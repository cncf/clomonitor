-- Start transaction and plan tests
begin;
select plan(3);

-- Non existing project
select is(
    get_project_by_id('00000000-0001-0000-0000-000000000000')::jsonb,
    (null::jsonb),
    'Null is returned if the requested project does not exist'
);

-- Seed some data

-- Foundation owning the projects
insert into foundation values ('cncf', 'CNCF', 'http://127.0.0.1:8080/cncf.yaml');

-- Project with all fields set
insert into project (
    project_id,
    name,
    display_name,
    description,
    category,
    home_url,
    logo_url,
    logo_dark_url,
    devstats_url,
    score,
    rating,
    accepted_at,
    updated_at,
    maturity,
    foundation_id
) values (
    '00000000-0001-0000-0000-000000000000',
    'artifact-hub',
    'Artifact Hub',
    'Artifact Hub is a web-based application that enables finding, installing, and publishing packages and configurations for CNCF projects.',
    'category1',
    'https://artifacthub.io',
    'https://raw.githubusercontent.com/cncf/artwork/master/projects/artifacthub/icon/color/artifacthub-icon-color.svg',
    'https://raw.githubusercontent.com/cncf/artwork/master/projects/artifacthub/icon/white/artifacthub-icon-white.svg',
    'https://artifacthub.devstats.cncf.io/',
    '{"k": "v", "agent_readiness": 86.0, "agent_readiness_weight": 14}',
    'a',
    '2021-01-01',
    '2022-02-24 09:40:42.695654+01',
    'sandbox',
    'cncf'
);

-- Project with only required fields
insert into project (
    project_id,
    name,
    description,
    category,
    home_url,
    score,
    rating,
    accepted_at,
    updated_at,
    maturity,
    foundation_id
) values (
    '00000000-0002-0000-0000-000000000000',
    'artifact-hub-minimal',
    'Artifact Hub project with only required fields.',
    'category1',
    'https://minimal.artifacthub.io',
    '{"k": "v"}',
    'b',
    '2021-01-02',
    '2022-02-24 09:40:42.695654+01',
    'sandbox',
    'cncf'
);

-- Older snapshot of the project with all fields set
insert into project_snapshot (
    project_id,
    date,
    data
) values (
    '00000000-0001-0000-0000-000000000000',
    '2022-01-01',
    '{"k": "v"}'
);

-- Newer snapshot of the project with all fields set
insert into project_snapshot (
    project_id,
    date,
    data
) values (
    '00000000-0001-0000-0000-000000000000',
    '2022-01-02',
    '{"k": "v"}'
);

-- Repository of the project with all fields set
insert into repository (
    repository_id,
    name,
    url,
    check_sets,
    digest,
    score,
    project_id
) values (
    '00000000-0000-0001-0000-000000000000',
    'artifact-hub',
    'https://github.com/artifacthub/hub',
    '{code, community}',
    '653b5219d16a2e5be274a7fb765916789ae68fbb',
    '{"k": "v", "agent_readiness": 86.0, "agent_readiness_weight": 14}',
    '00000000-0001-0000-0000-000000000000'
);

-- Repository of the project with only required fields
insert into repository (
    repository_id,
    name,
    url,
    check_sets,
    digest,
    score,
    project_id
) values (
    '00000000-0000-0002-0000-000000000000',
    'artifact-hub-minimal',
    'https://github.com/artifacthub/minimal',
    '{code, community}',
    '753b5219d16a2e5be274a7fb765916789ae68fbb',
    '{"k": "v"}',
    '00000000-0002-0000-0000-000000000000'
);

-- Report of the repository of the project with all fields set (its processing
-- errors must not be exposed)
insert into report (
    report_id,
    check_sets,
    data,
    errors,
    updated_at,
    repository_id
) values (
    '5133b909-a5b3-4c24-87b1-16b02a955ffa',
    '{code, community}',
    '{
        "agent_readiness": {
            "content_discoverability": {
                "passed": true
            }
        },
        "k": "v"
    }',
    'error linting repository: internal details',
    '2022-02-24 09:40:42.695654+01',
    '00000000-0000-0001-0000-000000000000'
);

-- Report of the repository of the project with only required fields
insert into report (
    report_id,
    check_sets,
    data,
    updated_at,
    repository_id
) values (
    '6133b909-a5b3-4c24-87b1-16b02a955ffa',
    '{code, community}',
    '{"k": "v"}',
    '2022-02-24 09:40:42.695654+01',
    '00000000-0000-0002-0000-000000000000'
);

-- Run some tests
select is(
    get_project_by_id('00000000-0001-0000-0000-000000000000')::jsonb,
    '{
        "category": "category1",
        "description": "Artifact Hub is a web-based application that enables finding, installing, and publishing packages and configurations for CNCF projects.",
        "devstats_url": "https://artifacthub.devstats.cncf.io/",
        "display_name": "Artifact Hub",
        "home_url": "https://artifacthub.io",
        "id": "00000000-0001-0000-0000-000000000000",
        "logo_url": "https://raw.githubusercontent.com/cncf/artwork/master/projects/artifacthub/icon/color/artifacthub-icon-color.svg",
        "logo_dark_url": "https://raw.githubusercontent.com/cncf/artwork/master/projects/artifacthub/icon/white/artifacthub-icon-white.svg",
        "maturity": "sandbox",
        "name": "artifact-hub",
        "rating": "a",
        "repositories": [
            {
                "digest": "653b5219d16a2e5be274a7fb765916789ae68fbb",
                "check_sets": ["code", "community"],
                "name": "artifact-hub",
                "report": {
                    "report_id": "5133b909-a5b3-4c24-87b1-16b02a955ffa",
                    "check_sets": ["code", "community"],
                    "data": {
                        "agent_readiness": {
                            "content_discoverability": {
                                "passed": true
                            }
                        },
                        "k": "v"
                    },
                    "updated_at": 1645692042
                },
                "repository_id": "00000000-0000-0001-0000-000000000000",
                "score": {
                    "k": "v",
                    "agent_readiness": 86.0,
                    "agent_readiness_weight": 14
                },
                "url": "https://github.com/artifacthub/hub"
            }
        ],
        "score": {
            "k": "v",
            "agent_readiness": 86.0,
            "agent_readiness_weight": 14
        },
        "snapshots": [
            "2022-01-02",
            "2022-01-01"
        ],
        "accepted_at": 1609459200,
        "updated_at": 1645692042,
        "foundation": "cncf"
    }'::jsonb,
    'Project returned as a json object without report errors'
);

-- Project with only required fields and no snapshots (null fields stripped,
-- repositories and snapshots filtered by project)
select is(
    get_project_by_id('00000000-0002-0000-0000-000000000000')::jsonb,
    '{
        "category": "category1",
        "description": "Artifact Hub project with only required fields.",
        "home_url": "https://minimal.artifacthub.io",
        "id": "00000000-0002-0000-0000-000000000000",
        "maturity": "sandbox",
        "name": "artifact-hub-minimal",
        "rating": "b",
        "repositories": [
            {
                "digest": "753b5219d16a2e5be274a7fb765916789ae68fbb",
                "check_sets": ["code", "community"],
                "name": "artifact-hub-minimal",
                "report": {
                    "report_id": "6133b909-a5b3-4c24-87b1-16b02a955ffa",
                    "check_sets": ["code", "community"],
                    "data": {"k": "v"},
                    "updated_at": 1645692042
                },
                "repository_id": "00000000-0000-0002-0000-000000000000",
                "score": {"k": "v"},
                "url": "https://github.com/artifacthub/minimal"
            }
        ],
        "score": {"k": "v"},
        "accepted_at": 1609545600,
        "updated_at": 1645692042,
        "foundation": "cncf"
    }'::jsonb,
    'Project with only required fields returned as a json object without null fields or snapshots'
);

-- Finish tests and rollback transaction
select * from finish();
rollback;
