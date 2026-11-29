import React, { useReducer } from 'react';
import PropTypes, { oneOfType } from 'prop-types';
import styled from 'styled-components';
import { CaretDownOutlined, CaretRightOutlined } from '@ant-design/icons';
import { Divider as AntdDivider, Form as AntdForm } from 'antd';

const DEFAULT_SPAN = 5;
const formItemLayout = {
  labelCol: { span: DEFAULT_SPAN },
  wrapperCol: { span: 24 - DEFAULT_SPAN },
  labelAlign: 'left',
};

const Form = styled(AntdForm)`
  .ant-form-item {
    margin-bottom: 8px;
  }

  .ant-form-item-control {
    display: inline-block;
  }
`;

const FormWrapper = ({ children, ...props }) => (
  <AntdForm.Item {...formItemLayout} {...props}>
    {children}
  </AntdForm.Item>
);

FormWrapper.propTypes = {
  children: PropTypes.node.isRequired,
};
Form.Item = FormWrapper;

const DividerWrapper = ({ children, ...props }) => (
  <AntdDivider orientation="left" {...props}>
    {children}
  </AntdDivider>
);

DividerWrapper.propTypes = {
  children: PropTypes.node.isRequired,
};
Form.Divider = DividerWrapper;

Form.Item.propTypes = AntdForm.Item.propTypes;
Form.Divider.propTypes = AntdDivider.propTypes;

const CollapsibleHeader = styled.span`
  cursor: pointer;
  user-select: none;
`;

const Collapsible = ({
  title,
  children,
  defaultExpanded = false,
  expanded,
  onChange,
  dataTestId,
}) => {
  const [internalExpanded, toggleInternal] = useReducer(
    state => !state,
    defaultExpanded
  );

  const isControlled = expanded !== undefined;
  const isExpanded = isControlled ? expanded : internalExpanded;

  const handleToggle = () => {
    if (isControlled) {
      onChange?.(!expanded);
    } else {
      toggleInternal();
      onChange?.(!isExpanded);
    }
  };

  const handleHeaderClick = e => {
    // Let interactive elements inside the title (e.g. help links) work without toggling
    if (e.target.closest('a, button')) return;
    handleToggle();
  };

  return (
    <>
      <DividerWrapper>
        <CollapsibleHeader
          data-testid={dataTestId}
          role="button"
          tabIndex={0}
          aria-expanded={isExpanded}
          onClick={handleHeaderClick}>
          {title} {isExpanded ? <CaretDownOutlined /> : <CaretRightOutlined />}
        </CollapsibleHeader>
      </DividerWrapper>
      <div style={{ display: isExpanded ? 'unset' : 'none' }}>{children}</div>
    </>
  );
};

Collapsible.propTypes = {
  title: PropTypes.oneOfType([PropTypes.string, PropTypes.node]).isRequired,
  children: oneOfType([PropTypes.node, PropTypes.arrayOf(PropTypes.node)])
    .isRequired,
  defaultExpanded: PropTypes.bool,
  expanded: PropTypes.bool,
  onChange: PropTypes.func,
  dataTestId: PropTypes.string,
};

Form.Collapsible = Collapsible;

export default Form;
