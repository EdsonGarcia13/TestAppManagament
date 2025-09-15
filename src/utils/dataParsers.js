const sortByCreatedAt = (a, b) => new Date(a.created_at) - new Date(b.created_at);

export const parseRawData = (
  mvpsRes,
  epicsRes,
  componentsRes,
  userStoriesRes,
  prsRes,
  endpointsRes
) => {
  const prsByHuId = (prsRes || []).reduce((acc, pr) => {
    (acc[pr.user_story_id] = acc[pr.user_story_id] || []).push(pr);
    return acc;
  }, {});

  const endpointsByComponentId = (endpointsRes || []).reduce((acc, endpoint) => {
    (acc[endpoint.component_id] = acc[endpoint.component_id] || []).push(endpoint);
    return acc;
  }, {});

  const userStoriesByComponentId = (userStoriesRes || []).reduce((acc, userStory) => {
    userStory.prs = (prsByHuId[userStory.id] || []).sort(sortByCreatedAt);

    let huJson = {};
    try {
      huJson = JSON.parse(userStory.hu);
    } catch {
      huJson = { title: userStory.hu || '', description: '' };
    }

    const processedStory = {
      ...userStory,
      title: huJson.title,
      description: huJson.description,
    };

    (acc[userStory.component_id] = acc[userStory.component_id] || []).push(processedStory);
    return acc;
  }, {});

  const componentsByEpicId = (componentsRes || []).reduce((acc, comp) => {
    comp.userStories = (userStoriesByComponentId[comp.id] || []).sort(sortByCreatedAt);
    if (comp.category === 'backend') {
      comp.endpoints = (endpointsByComponentId[comp.id] || []).sort(sortByCreatedAt);
    }
    (acc[comp.epic_id] = acc[comp.epic_id] || { backend: [], frontend: [], database: [] });
    acc[comp.epic_id][comp.category].push(comp);
    return acc;
  }, {});

  const epicsByMvpId = (epicsRes || []).reduce((acc, epic) => {
    const components = componentsByEpicId[epic.id] || { backend: [], frontend: [], database: [] };
    epic.backend = components.backend.sort(sortByCreatedAt);
    epic.frontend = components.frontend.sort(sortByCreatedAt);
    epic.database = components.database.sort(sortByCreatedAt);
    (acc[epic.mvp_id] = acc[epic.mvp_id] || []).push(epic);
    return acc;
  }, {});

  const finalMvps = (mvpsRes || [])
    .sort(sortByCreatedAt)
    .map(mvp => ({
      ...mvp,
      epics: (epicsByMvpId[mvp.id] || []).sort(sortByCreatedAt)
    }));

  return finalMvps;
};

export const parseCommits = (commitsString) => {
    if (!commitsString || commitsString.trim() === '') {
        return [];
    }
    try {
        const commitsData = JSON.parse(commitsString);
        if (Array.isArray(commitsData)) {
            return commitsData.map(c =>
                (typeof c === 'object' && c !== null && c.hasOwnProperty('message'))
                ? c
                : { message: String(c), description: '' }
            );
        }
    } catch (e) {
        console.warn(`Commit data is not valid JSON. Converting legacy string: "${commitsString}"`);
        return commitsString
            .split(/[,;]/)
            .map(s => s.trim())
            .filter(s => s)
            .map(message => ({ message: message, description: '' }));
    }
    return [];
};