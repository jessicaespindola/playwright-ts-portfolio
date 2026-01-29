/**
 * Allure Report History Helper
 * 
 * This script manages Allure report history for CI/CD environments.
 * It preserves the history directory between builds to maintain trend data.
 */

import fs from 'fs-extra';
import path from 'path';

const RESULTS_DIR = process.env.ALLURE_RESULTS_DIR || 'allure-results';
const REPORTS_DIR = process.env.ALLURE_REPORTS_DIR || 'allure-report';
const HISTORY_DIR = path.join(REPORTS_DIR, 'history');

export async function preserveHistory(): Promise<void> {
  try {
    if (fs.existsSync(HISTORY_DIR)) {
      const tempHistoryDir = path.join(RESULTS_DIR, 'history');
      await fs.copy(HISTORY_DIR, tempHistoryDir);
      console.log('✅ Allure history preserved');
    }
  } catch (error) {
    console.warn('⚠️ Could not preserve Allure history:', error);
  }
}

export async function restoreHistory(): Promise<void> {
  try {
    const tempHistoryDir = path.join(RESULTS_DIR, 'history');
    if (fs.existsSync(tempHistoryDir)) {
      await fs.ensureDir(HISTORY_DIR);
      await fs.copy(tempHistoryDir, HISTORY_DIR, { overwrite: true });
      console.log('✅ Allure history restored');
    }
  } catch (error) {
    console.warn('⚠️ Could not restore Allure history:', error);
  }
}
