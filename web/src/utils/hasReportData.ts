import { isNil } from 'lodash';

import { Repository, RepositoryWithReportData } from '../types';

/**
 * Checks whether the repository has report data to display.
 */
const hasReportData = (repo: Repository): repo is RepositoryWithReportData => !isNil(repo.report?.data);

export default hasReportData;
