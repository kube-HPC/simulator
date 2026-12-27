import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import tryParse from 'utils/handleParsing';
import {
  BottomPanel,
  RightAlignedButton,
  PanelButton,
  RightPanel,
} from 'components/Drawer';
import { Card, JsonEditor } from 'components/common';
import { Checkbox } from 'antd';
import _ from 'lodash';
import { mapObjValues, notification, stringify } from 'utils';
import schema from './schema';
import AlgorithmUploadFile from './AlgorithmUploadFile';

const isEmpty = v =>
  v === undefined ||
  v === `` ||
  v === null ||
  (typeof v === `object` && !Object.entries(v).length);
const isNotEmpty = ({ value }) => !isEmpty(value);

const hasKaiObject = kaiObject => {
  if (!kaiObject || typeof kaiObject !== 'object') return false;

  return Object.values(kaiObject).some(value => !isEmpty(value));
};

const hasGpu = json =>
  Object.prototype.hasOwnProperty.call(json, 'gpu') && json.gpu != null;

const { BUILD_TYPES } = schema;
const AlgorithmJsonEditor = ({
  isEdit,
  editorJsonValue,
  setEditorJsonValue,
  onWizardSubmit,
  toggleEditor,
  setIsCheckForceStopAlgorithms,
  refCheckForceStopAlgorithms,
  isCheckForceStopAlgorithms,
  sourceJson,
  fileList,
  setFileList,
}) => {
  const [isCodeProp, setIsCodeProp] = useState(false);

  const onBeforeEditorSubmit = ({ src }) => {
    // JSON submit
    const srcJson = JSON.parse(src);
    const buildTypeSubmit = srcJson.type;

    const formData = new FormData();

    if (
      buildTypeSubmit &&
      buildTypeSubmit.toLowerCase() === BUILD_TYPES.CODE.field
    ) {
      const [file] = fileList;

      if (!isEdit && !srcJson.algorithmImage && !fileList.length) {
        notification({
          message: `Error`,
          description: `Please provide a file!`,
        });
        return;
      }

      formData.append(`file`, file);
    }

    const payload = srcJson;
    delete payload.type;

    if (hasGpu(payload) && hasKaiObject(payload.kaiObject)) {
      notification({
        message: 'Error',
        description:
          'Please keep only one resource type: either gpu or kaiObject.',
      });
      return;
    }

    if (hasKaiObject(payload.kaiObject)) {
      if (!payload.kaiObject.queue || payload.kaiObject.queue.trim() === '') {
        notification({
          message: `Error`,
          description: `KAI queue is required when kaiObject is provided.`,
        });
        return;
      }

      if (
        !isEmpty(payload.kaiObject.memory) &&
        !isEmpty(payload.kaiObject.fraction)
      ) {
        notification({
          message: 'Error',
          description:
            'Please keep only one KAI allocation type: either memory or fraction.',
        });
        return;
      }

      if (
        isEmpty(payload.kaiObject.memory) &&
        isEmpty(payload.kaiObject.fraction)
      ) {
        notification({
          message: 'Error',
          description:
            'Please provide one KAI allocation type: either memory or fraction.',
        });
        return;
      }

      payload.kaiObject.queue = payload.kaiObject.queue.trim();
      if (isEdit) {
        payload.gpu = null;
      } else {
        delete payload.gpu;
      }
    } else if (isEdit && (payload.kaiObject == null || hasGpu(payload))) {
      payload.kaiObject = null;
    } else if (hasGpu(payload)) {
      delete payload.kaiObject;
    }

    if (buildTypeSubmit === BUILD_TYPES.GIT.label) {
      const commitObject = _.get(payload, BUILD_TYPES.GIT.COMMIT.field);
      if (commitObject.id === '') {
        delete payload.gitRepository.commit;
      }
    }

    if (payload.option) {
      const payloadFilteredOption = mapObjValues({
        obj: payload.option,
        predicate: isNotEmpty,
      });

      payload.option = payloadFilteredOption;
    }

    // workerEnv and algorithmEnv
    payload.workerEnv = payload.workerEnv ?? {};
    payload.algorithmEnv = payload.algorithmEnv ?? {};

    formData.append(`payload`, stringify(payload));
    onWizardSubmit({ formData });
  };

  const onEditorSubmit = () => {
    tryParse({ src: editorJsonValue, onSuccess: onBeforeEditorSubmit });
  };

  const handleSave = () => {
    onEditorSubmit();
  };

  const resetJson = () => {
    setEditorJsonValue(sourceJson);
  };

  useEffect(() => {
    setIsCodeProp(editorJsonValue.indexOf('"Code"') > -1 || false);
  }, [editorJsonValue]);

  return (
    <>
      <Card
        data-testid="add-algorithm-json-editor"
        style={{ flex: 1 }}
        styles={{ body: { height: '100%' } }}>
        <JsonEditor
          value={editorJsonValue}
          onChange={setEditorJsonValue}
          onSave={handleSave}
        />
      </Card>
      {isCodeProp && (
        <Card>
          <AlgorithmUploadFile
            testId="add-algorithm-json-code-upload"
            fileList={fileList}
            setFileList={setFileList}
            isEdit={isEdit}
          />
        </Card>
      )}
      <BottomPanel>
        <PanelButton
          key="back-to-form"
          data-testid="add-algorithm-json-back-to-form-button"
          onClick={toggleEditor}>
          Back to form
        </PanelButton>
        {isEdit && (
          <PanelButton key="original-json" onClick={() => resetJson()}>
            Original Json
          </PanelButton>
        )}
        <RightPanel>
          {isEdit && (
            <Checkbox
              data-testid="add-algorithm-json-stop-running-checkbox"
              ref={refCheckForceStopAlgorithms}
              checked={isCheckForceStopAlgorithms}
              onClick={e => setIsCheckForceStopAlgorithms(e.target.checked)}>
              Stop running algorithms
            </Checkbox>
          )}
          <RightAlignedButton
            key="Submit"
            data-testid="add-algorithm-json-submit-button"
            type="primary"
            onClick={onEditorSubmit}>
            Submit
          </RightAlignedButton>
        </RightPanel>
      </BottomPanel>
    </>
  );
};

AlgorithmJsonEditor.propTypes = {
  isEdit: PropTypes.bool.isRequired,
  editorJsonValue: PropTypes.string.isRequired,
  setEditorJsonValue: PropTypes.func.isRequired,
  onWizardSubmit: PropTypes.func.isRequired,
  // toggleEditor is a function to switch back to the form view
  toggleEditor: PropTypes.func.isRequired,
  setIsCheckForceStopAlgorithms: PropTypes.func.isRequired,
  // refCheckForceStopAlgorithms is a ref (object) or callback ref (function)
  refCheckForceStopAlgorithms: PropTypes.oneOfType([
    PropTypes.func,
    PropTypes.object,
  ]).isRequired,
  isCheckForceStopAlgorithms: PropTypes.bool.isRequired,
  sourceJson: PropTypes.oneOfType([PropTypes.object, PropTypes.string])
    .isRequired,
  fileList: PropTypes.arrayOf(PropTypes.object).isRequired,
  setFileList: PropTypes.func.isRequired,
};

export default AlgorithmJsonEditor;
