import { Repository } from '../types';
import hasReportData from './hasReportData';

const repo: Repository = {
  repository_id: '00000000-0000-0000-0000-000000000001',
  name: 'repo',
  url: 'https://github.com/org/repo',
  check_sets: [],
};

describe('hasReportData', () => {
  it.each([
    ['without report', repo, false],
    ['with report without data', { ...repo, report: { report_id: 'id', updated_at: 1 } }, false],
    ['with null report data', { ...repo, report: { report_id: 'id', updated_at: 1, data: null } }, false],
    ['with report data', { ...repo, report: { report_id: 'id', updated_at: 1, data: {} } }, true],
  ])('checks repository %s', (_, input: Repository, expected: boolean) => {
    expect(hasReportData(input)).toBe(expected);
  });
});
