import React from 'react';
import { Form, Input, Button, Space } from 'antd';
import { MinusCircleOutlined, PlusOutlined } from '@ant-design/icons';
import PropTypes from 'prop-types';

const KeyValueForm = ({
  fieldName,
  titleButtoAdd,
  buttonWidth,
  testIdPrefix = undefined,
}) => (
  <Form.List name={fieldName}>
    {(fields, { add, remove }) => (
      <>
        {fields.map(({ key, name, fieldKey, ...restField }) => (
          <Space
            key={key}
            style={{ display: 'flex', marginBottom: 8 }}
            align="baseline">
            <Form.Item
              {...restField}
              name={[name, 'key']}
              fieldKey={[fieldKey, 'key']}
              rules={[{ required: true, message: 'Missing key' }]}>
              <Input
                placeholder="Key"
                data-testid={
                  testIdPrefix ? `${testIdPrefix}-key-${name}` : undefined
                }
              />
            </Form.Item>
            <Form.Item
              {...restField}
              name={[name, 'value']}
              fieldKey={[fieldKey, 'value']}
              rules={[{ required: true, message: 'Missing value' }]}>
              <Input
                placeholder="Value"
                data-testid={
                  testIdPrefix ? `${testIdPrefix}-value-${name}` : undefined
                }
              />
            </Form.Item>
            <MinusCircleOutlined
              data-testid={
                testIdPrefix ? `${testIdPrefix}-remove-${name}` : undefined
              }
              onClick={() => remove(name)}
            />
          </Space>
        ))}
        <Form.Item>
          <Button
            data-testid={
              testIdPrefix ? `${testIdPrefix}-add-button` : undefined
            }
            style={{ width: buttonWidth ?? '100%' }}
            type="dashed"
            onClick={() => add()}
            icon={<PlusOutlined />}>
            {titleButtoAdd ?? 'Add Key-Value Pair'}
          </Button>
        </Form.Item>
      </>
    )}
  </Form.List>
);

KeyValueForm.propTypes = {
  fieldName: PropTypes.oneOfType([
    PropTypes.string,
    PropTypes.arrayOf(
      PropTypes.oneOfType([PropTypes.string, PropTypes.number])
    ),
  ]).isRequired,
  label: PropTypes.oneOfType([PropTypes.string, PropTypes.node]),
  titleButtoAdd: PropTypes.string,
  buttonWidth: PropTypes.string,
  testIdPrefix: PropTypes.string,
};

export default KeyValueForm;
