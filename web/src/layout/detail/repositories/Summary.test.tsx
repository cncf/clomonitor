import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRequire } from 'module';
import { BrowserRouter as Router } from 'react-router-dom';
import { vi } from 'vitest';

import { Repository } from '../../../types';
import Summary from './Summary';

const mockUseNavigate = vi.fn();

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockUseNavigate,
  };
});

const require = createRequire(import.meta.url);

const getRepositories = (fixtureId: string): Repository[] => {
  return require(`./__fixtures__/Summary/${fixtureId}.json`) as Repository[];
};

const mockScrollIntoView = vi.fn();

const defaultProps = {
  scrollIntoView: mockScrollIntoView,
};

describe('Summary', () => {
  afterEach(() => {
    vi.resetAllMocks();
  });

  it('creates snapshot', () => {
    const repositories = getRepositories('1');
    const { asFragment } = render(
      <Router>
        <Summary {...defaultProps} repositories={repositories} />
      </Router>
    );
    expect(asFragment()).toMatchSnapshot();
  });

  describe('Render', () => {
    it('renders component', () => {
      const repositories = getRepositories('1');
      render(
        <Router>
          <Summary {...defaultProps} repositories={repositories} />
        </Router>
      );

      expect(screen.getByText('Repository')).toBeInTheDocument();
      expect(screen.getByText('Global')).toBeInTheDocument();
      expect(screen.getByText('Documentation')).toBeInTheDocument();
      expect(screen.getByText('License')).toBeInTheDocument();
      expect(screen.getByText('Best Practices')).toBeInTheDocument();
      expect(screen.getByText('Security')).toBeInTheDocument();
      expect(screen.getByText('Legal')).toBeInTheDocument();
      expect(screen.getByText('Agent Readiness')).toHaveClass('d-xxxl-inline-block');
      expect(screen.getByText('Agents')).toHaveClass('d-xl-inline-block', 'd-xxxl-none');

      expect(screen.getByText('spec')).toBeInTheDocument();
      expect(screen.getByText('sdk-go')).toBeInTheDocument();
      expect(screen.getByText('sdk-javascript')).toBeInTheDocument();
      expect(screen.getByText('sdk-csharp')).toBeInTheDocument();
      expect(screen.getByText('sdk-java')).toBeInTheDocument();
      expect(screen.getByText('sdk-python')).toBeInTheDocument();

      const btns = screen.getAllByRole('button', { name: /Go from summary to section:/i });
      expect(btns).toHaveLength(6);

      expect(screen.getByText('44')).toBeInTheDocument();
      expect(screen.getByText('60')).toBeInTheDocument();
      expect(screen.getByText('80')).toBeInTheDocument();
      expect(screen.getByText('35')).toBeInTheDocument();
      expect(screen.getByText('57')).toBeInTheDocument();
      expect(screen.getByText('0')).toBeInTheDocument();

      expect(screen.getAllByText('95')).toHaveLength(2);
      expect(screen.getAllByText('90')).toHaveLength(2);
      expect(screen.getAllByText('100')).toHaveLength(5);
      expect(screen.getAllByText('85')).toHaveLength(3);
      expect(screen.getAllByText('70')).toHaveLength(3);
      expect(screen.getAllByText('n/a')).toHaveLength(21);
    });
  });

  it('does not render repository without report data', () => {
    const repositories = getRepositories('2');
    render(
      <Router>
        <Summary {...defaultProps} repositories={repositories} />
      </Router>
    );

    expect(screen.getByText('Repository')).toBeInTheDocument();
    expect(screen.getByText('Global')).toBeInTheDocument();
    expect(screen.getByText('Documentation')).toBeInTheDocument();
    expect(screen.getByText('License')).toBeInTheDocument();
    expect(screen.getByText('Best Practices')).toBeInTheDocument();
    expect(screen.getByText('Security')).toBeInTheDocument();
    expect(screen.getByText('Legal')).toBeInTheDocument();
    expect(screen.getByText('Agent Readiness')).toBeInTheDocument();

    expect(screen.queryByText('go-control-panel')).toBeNull();
    expect(screen.getByText('envoy')).toBeInTheDocument();

    const btns = screen.getAllByRole('button', { name: /Go from summary to section:/i });
    expect(btns).toHaveLength(1);

    expect(screen.getByText('75')).toBeInTheDocument();
    expect(screen.getByText('100')).toBeInTheDocument();

    expect(screen.getAllByText('90')).toHaveLength(2);
    expect(screen.getAllByText('87')).toHaveLength(2);
    expect(screen.getAllByText('n/a')).toHaveLength(1);
  });

  it('does not render component when no repository has report data', () => {
    // Create the input fixture
    const repositories = getRepositories('2').filter((repo: Repository) => repo.name === 'go-control-panel');
    expect(repositories).toHaveLength(1);

    // Render the component fixture
    const { container } = render(
      <Router>
        <Summary {...defaultProps} repositories={repositories} />
      </Router>
    );

    // Verify the expected state
    expect(container).toBeEmptyDOMElement();
  });

  it('renders component', async () => {
    const repositories = getRepositories('1');
    render(
      <Router>
        <Summary {...defaultProps} repositories={repositories} />
      </Router>
    );

    const btn = screen.getAllByRole('button', { name: 'Go from summary to section: spec' });
    await userEvent.click(btn[0]);

    expect(mockUseNavigate).toHaveBeenCalledTimes(1);
    expect(mockUseNavigate).toHaveBeenCalledWith(
      {
        hash: 'spec',
        pathname: '/',
      },
      { state: null }
    );
  });

  it('does not render repository without report', () => {
    const repositories = getRepositories('3');
    render(
      <Router>
        <Summary {...defaultProps} repositories={repositories} />
      </Router>
    );

    expect(screen.queryByText('grpc.io')).toBeNull();
  });

  describe('Does not render', () => {
    it('when repositories is empty', () => {
      const { container } = render(
        <Router>
          <Summary {...defaultProps} repositories={[]} />
        </Router>
      );
      expect(container).toBeEmptyDOMElement();
    });
  });
});
