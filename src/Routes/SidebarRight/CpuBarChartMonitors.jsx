import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import BarChartMonitors from './BarChartMonitors.react';



const ContainerCPU = styled.div`
 height: 100vh;


`;

const CpuBarChartMonitors = ({metric}) => (
 <ContainerCPU>
  <BarChartMonitors metric={metric} />
</ContainerCPU>

);

CpuBarChartMonitors.propTypes = {
  metric: PropTypes.string.isRequired,
};

export default CpuBarChartMonitors;
