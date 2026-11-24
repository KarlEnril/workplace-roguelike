// 配置表加载器（从 packages/shared/config 读取 JSON）

import namingTable from '../../config/naming-table.json';
import backgroundProbability from '../../config/background-probability.json';
import clampRanges from '../../config/clamp-ranges.json';
import consumptionStrategy from '../../config/consumption-strategy.json';
import type { AppConfig } from '../types/config';

export function loadConfig(): AppConfig {
  return {
    naming_table: namingTable,
    background_probability: backgroundProbability,
    clamp_ranges: clampRanges,
    consumption_strategy: consumptionStrategy,
  };
}
