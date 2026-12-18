import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRequire } from 'module';
import { BrowserRouter as Router } from 'react-router-dom';
import { vi } from 'vitest';

import { Repository } from '../../../types';
import RepositoriesList from './index';
vi.mock('react-markdown', () => ({
  __esModule: true,
  default: () => <div />,
}));
vi.mock('rehype-external-links', () => ({
  __esModule: true,
  default: () => <></>,
}));

const { mockUseNavigate, mockUseParams } = vi.hoisted(() => ({
  mockUseNavigate: vi.fn(),
  mockUseParams: vi.fn(),
}));

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockUseNavigate,
    useParams: mockUseParams,
  };
});

const require = createRequire(import.meta.url);

const getRepositories = (fixtureId: string): Repository[] => {
  return require(`./__fixtures__/index/${fixtureId}.json`) as Repository[];
};

const mockScrollIntoView = vi.fn();

const defaultProps = {
  isSnapshotVisible: false,
  scrollIntoView: mockScrollIntoView,
};

describe('RepositoriesList', () => {
  beforeEach(() => {
    mockUseParams.mockReturnValue({ project: 'proj', foundation: 'cncf' });
  });

  afterEach(() => {
    mockUseNavigate.mockReset();
    mockUseParams.mockReset();
    vi.clearAllMocks();
  });

  it('creates snapshot', () => {
    const repositories = getRepositories('1');
    const { asFragment } = render(
      <Router>
        <RepositoriesList {...defaultProps} repositories={repositories} />
      </Router>
    );
    expect(asFragment()).toMatchSnapshot();
  });

  describe('Render', () => {
    it('renders component', () => {
      const repositories = getRepositories('1');
      render(
        <Router>
          <RepositoriesList {...defaultProps} repositories={repositories} />
        </Router>
      );

      expect(screen.getByText('Repositories')).toBeInTheDocument();
      expect(screen.getAllByText('Agent Readiness').length).toBeGreaterThan(0);
      expect(screen.getByTestId('repositories-summary')).toBeInTheDocument();
      expect(screen.getAllByTestId('repository-info')).toHaveLength(6);
      expect(screen.getAllByTestId('dropdown-btn')).toHaveLength(6);
      const anchorBtns = screen.getAllByRole('button', { name: /Link to anchor/i });
      expect(anchorBtns).toHaveLength(27);

      // Sorted repos
      expect(anchorBtns[0]).toHaveAttribute('aria-label', 'Link to anchor spec');
      expect(anchorBtns[7]).toHaveAttribute('aria-label', 'Link to anchor sdk-go');
      expect(anchorBtns[11]).toHaveAttribute('aria-label', 'Link to anchor sdk-javascript');
      expect(anchorBtns[15]).toHaveAttribute('aria-label', 'Link to anchor sdk-csharp');
      expect(anchorBtns[19]).toHaveAttribute('aria-label', 'Link to anchor sdk-java');
      expect(anchorBtns[23]).toHaveAttribute('aria-label', 'Link to anchor sdk-python');
    });

    it('does not render processing errors', () => {
      // Fixture keeps errors, with and without report data, to mimic historical snapshot payloads
      const repositories = getRepositories('2');
      render(
        <Router>
          <RepositoriesList {...defaultProps} repositories={repositories} />
        </Router>
      );

      expect(screen.getAllByText('envoy').length).toBeGreaterThan(0);
      expect(screen.queryByRole('alert')).toBeNull();
      expect(screen.queryByText(/error running dco check/)).toBeNull();
      expect(screen.queryByText(/error cloning repository/)).toBeNull();
    });

    it('does not render repository without report data', () => {
      const repositories = getRepositories('2');
      render(
        <Router>
          <RepositoriesList {...defaultProps} repositories={repositories} />
        </Router>
      );

      expect(screen.getAllByTestId('repository-info')).toHaveLength(3);
      expect(screen.queryByText('go-control-panel')).toBeNull();
    });

    it('does not render repository without report', () => {
      const repositories = getRepositories('3');
      render(
        <Router>
          <RepositoriesList {...defaultProps} repositories={repositories} />
        </Router>
      );

      expect(screen.queryByText('grpc.io')).toBeNull();
    });

    it('does not render summary when only one repository has report data', () => {
      // Create the input fixture
      const repositories = getRepositories('2').filter((repo: Repository) =>
        ['go-control-panel', 'envoy'].includes(repo.name)
      );
      expect(repositories).toHaveLength(2);

      // Render the component fixture
      render(
        <Router>
          <RepositoriesList {...defaultProps} repositories={repositories} />
        </Router>
      );

      // Verify the expected state
      expect(screen.getByText('Repositories')).toBeInTheDocument();
      expect(screen.queryByTestId('repositories-summary')).toBeNull();
      expect(screen.getAllByTestId('repository-info')).toHaveLength(1);
      expect(screen.getAllByText('envoy').length).toBeGreaterThan(0);
      expect(screen.queryByText('go-control-panel')).toBeNull();
    });

    it('does not render component when no repository has report data', () => {
      // Create the input fixture
      const repositories = [
        ...getRepositories('2').filter((repo: Repository) => repo.name === 'go-control-panel'),
        ...getRepositories('3').filter((repo: Repository) => repo.name === 'grpc.io'),
      ];
      expect(repositories).toHaveLength(2);

      // Render the component fixture
      const { container } = render(
        <Router>
          <RepositoriesList {...defaultProps} repositories={repositories} />
        </Router>
      );

      // Verify the expected state
      expect(container).toBeEmptyDOMElement();
    });

    it('clicks anchor link', async () => {
      const repositories = getRepositories('1');
      render(
        <Router>
          <RepositoriesList {...defaultProps} repositories={repositories} />
        </Router>
      );

      const anchors = screen.getAllByRole('button', { name: 'Link to anchor sdk-go' });
      await userEvent.click(anchors[0]);

      expect(mockScrollIntoView).toHaveBeenCalledTimes(1);
      expect(mockScrollIntoView).toHaveBeenCalledWith('#sdk-go');
      expect(mockUseNavigate).toHaveBeenCalledTimes(1);
      expect(mockUseNavigate).toHaveBeenCalledWith(
        {
          hash: 'sdk-go',
          pathname: '/',
        },
        { state: null }
      );
    });

    it('does not render dropdown when snapshot is visible', async () => {
      const repositories = getRepositories('1');
      render(
        <Router>
          <RepositoriesList {...defaultProps} repositories={repositories} isSnapshotVisible />
        </Router>
      );

      expect(screen.getByText('Repositories')).toBeInTheDocument();
      expect(screen.queryByTestId('dropdown-btn')).toBeNull();
    });
  });
});
