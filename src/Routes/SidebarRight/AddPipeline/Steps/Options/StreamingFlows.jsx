import React, { useState, useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import { Form, HelpSiteLink } from 'components/common';
import { Select } from 'antd';
import has from 'lodash/has';
import StreamingFlowKeyValue from '../Nodes/StreamingFlowKeyValue';
import useWizardContext from '../../useWizardContext';

const smallSelectStyle = { width: '150px' };

const StreamingFlows = ({ form, initialState }) => {
  const firstLoad = useRef(true);
  const {
    form: { setFieldsValue },
    setForm,
  } = useWizardContext();

  const [listFlow, setListFlow] = useState(
    initialState?.streaming?.flows || []
  );
  const [arrayListFlow, setArrayListFlow] = useState(
    ['No Default', ...Object.keys(listFlow)] || []
  );

  useEffect(() => {
    if (firstLoad.current) {
      firstLoad.current = false;
    } else {
      const listFlowKeys = Object.keys(listFlow);
      setArrayListFlow(['No Default', ...listFlowKeys]);

      const defaultFlowValue = form.getFieldValue(['streaming', 'defaultFlow']);
      if (!has(listFlow, defaultFlowValue)) {
        setTimeout(() => {
          form.setFieldsValue({ streaming: { defaultFlow: '' } });
          setForm();
        }, 100);
      }
    }
  }, [form, listFlow]);

  useEffect(() => {
    if (
      initialState?.streaming?.flows &&
      !has(initialState?.streaming?.flows, initialState?.streaming?.defaultFlow)
    ) {
      if (Object.keys(initialState.streaming.flows).length === 0) {
        setFieldsValue({ streaming: { defaultFlow: '' } });
      }
    } else {
      setTimeout(() => {
        setFieldsValue({
          streaming: {
            defaultFlow: initialState?.streaming?.defaultFlow || '',
          },
        });
      }, 100);
    }
  }, []);

  return (
    <>
      <Form.Divider>
        Streaming Flows
        <HelpSiteLink link="/learn/streaming/" style={{ marginLeft: '4px' }} />
      </Form.Divider>

      <Form.Item label="Flows" name={['streaming', 'flows']}>
        <StreamingFlowKeyValue
          testIdPrefix="add-pipeline-options-streaming-flows"
          onChange={setListFlow}
          ValuePlaceholder="ex : a >> b >> c"
          isValueSignBoard
          titleKeyboard="Builder flow :"
          nameRef={['streaming', 'flows']}
          isOpenGraphNodes
        />
      </Form.Item>
      {arrayListFlow.length > 1 && (
        <Form.Item
          label="Default Flow"
          name={['streaming', 'defaultFlow']}
          getValueProps={value => ({
            value: value && has(listFlow, value) ? value : '',
          })}>
          <Select
            data-testid="add-pipeline-options-streaming-default-flow-select"
            style={smallSelectStyle}
            options={arrayListFlow.map((item, index) => ({
              value: index > 0 ? item : '',
              label: item,
            }))}
          />
        </Form.Item>
      )}
    </>
  );
};

StreamingFlows.propTypes = {
  form: PropTypes.shape({
    setFieldsValue: PropTypes.func.isRequired,
    getFieldsValue: PropTypes.func.isRequired,
    getFieldValue: PropTypes.func.isRequired,
    getFieldInstance: PropTypes.func.isRequired,
  }).isRequired,

  // eslint-disable-next-line react/forbid-prop-types
  initialState: PropTypes.object.isRequired,
};

export default StreamingFlows;
