import { useState, useEffect, useCallback, useMemo } from 'react';
import { DataService } from '../api/data';
import { parseRawData, parseCommits } from '../utils/dataParsers'; // Asegúrate de importar parseCommits
import { useModals } from './useModals';

export const useTrackerData = (session) => {
  const [mvps, setMvps] = useState([]);
  const [loadingData, setLoadingData] = useState(true);
  const [filters, setFilters] = useState({ mvp: 'all', gestorTecnico: 'all', epic: 'all', sprint: 'all' });

  const {
    openConfirmationModal,
    closeConfirmationModal,
    openSuccessModal,
    triggerScrollToId,
  } = useModals();

  // Función para obtener todos los datos, usada solo al inicio o en caso de resync forzado
  const fetchData = useCallback(async () => {
    setLoadingData(true);
    try {
      const [mvpsRes, epicsRes, componentsRes, userStoriesRes, prsRes, endpointsRes] =
        await DataService.getAll(['mvps', 'epics', 'components', 'user_stories', 'prs', 'endpoints']);
      const parsedMvps = parseRawData(
        mvpsRes,
        epicsRes,
        componentsRes,
        userStoriesRes,
        prsRes,
        endpointsRes
      );
      setMvps(parsedMvps);
    } catch (error) {
      console.error("Error fetching data:", error);
      // Aquí podrías mostrar un error global al usuario
    } finally {
      setLoadingData(false);
    }
  }, []);

  // Efecto para cargar los datos solo cuando la sesión está disponible
  useEffect(() => {
    if (session) {
      fetchData();
    }
  }, [session, fetchData]);

  // =====================================================================
  // LÓGICA DE MANEJO DE CAMBIOS GRANULARES Y OPTIMISTAS
  // =====================================================================

  const findAndModify = useCallback((items, id, callback) => {
    return items.map(item => {
      if (item.id === id) {
        return callback(item);
      }
      if (item.epics) {
        // Usa map para asegurar inmutabilidad y filtrado correcto si el elemento se elimina
        const updatedEpics = findAndModify(item.epics, id, callback);
        if (updatedEpics.length === item.epics.length && updatedEpics.every((val, idx) => val === item.epics[idx])) {
            return item; // No hay cambios profundos, devuelve el mismo objeto para evitar re-renderizados innecesarios
        }
        return { ...item, epics: updatedEpics };
      }
      if (item.backend || item.frontend || item.database) {
        const categories = ['backend', 'frontend', 'database'];
        let updatedItem = { ...item };
        let changed = false;
        for (const category of categories) {
          if (updatedItem[category]) {
            const updatedCategory = findAndModify(updatedItem[category], id, callback);
            if (updatedCategory.length !== updatedItem[category].length || updatedCategory.some((val, idx) => val !== updatedItem[category][idx])) {
              updatedItem[category] = updatedCategory;
              changed = true;
            }
          }
        }
        return changed ? updatedItem : item;
      }
      if (item.userStories) {
        const updatedUserStories = findAndModify(item.userStories, id, callback);
        if (updatedUserStories.length === item.userStories.length && updatedUserStories.every((val, idx) => val === item.userStories[idx])) {
            return item;
        }
        return { ...item, userStories: updatedUserStories };
      }
      if (item.prs) { // Para PRs anidados en User Stories
        const updatedPrs = findAndModify(item.prs, id, callback);
        if (updatedPrs.length === item.prs.length && updatedPrs.every((val, idx) => val === item.prs[idx])) {
            return item;
        }
        return { ...item, prs: updatedPrs };
      }
      if (item.endpoints) { // Para Endpoints anidados en Components
        const updatedEndpoints = findAndModify(item.endpoints, id, callback);
        if (updatedEndpoints.length === item.endpoints.length && updatedEndpoints.every((val, idx) => val === item.endpoints[idx])) {
            return item;
        }
        return { ...item, endpoints: updatedEndpoints };
      }
      return item;
    }).filter(Boolean); // Filtrar nulos si se usa para eliminación
  }, []);

  const handleUpdate = useCallback(async (id, updatedData, table) => {
    // 1. Actualización optimista en el estado local
    setMvps(currentMvps => {
      return findAndModify(currentMvps, id, (itemToUpdate) => {
        // Manejo especial para el campo 'hu' en user_stories que es un JSON string
        if (table === 'user_stories' && updatedData.hu) {
          const parsedHu = JSON.parse(updatedData.hu);
          return { ...itemToUpdate, ...updatedData, ...parsedHu };
        }
        // Manejo especial para el campo 'estado' en components que es un objeto
        if (table === 'components' && updatedData.estado) {
            return { ...itemToUpdate, estado: { ...itemToUpdate.estado, ...updatedData.estado } };
        }
        // Manejo especial para 'commits' en components
        if (table === 'components' && updatedData.commits !== undefined) {
             return { ...itemToUpdate, commits: updatedData.commits };
        }
        return { ...itemToUpdate, ...updatedData };
      });
    });

    // 2. Persistir el cambio en la base de datos
    const { error } = await DataService.update(table, id, updatedData);
    if (error) {
      console.error(`Error updating ${table}:`, error);
      // TODO: Implementar lógica de rollback aquí si la actualización falla.
      openSuccessModal(`Error actualizando ${table}. Los datos pueden no estar sincronizados.`);
      // O llamar a fetchData() para resincronizar en caso de error
      // fetchData();
    } else {
      // openSuccessModal(`${table.charAt(0).toUpperCase() + table.slice(1)} actualizado correctamente.`);
      // No necesitamos el modal de éxito para cada pequeña edición, solo para adiciones/eliminaciones.
    }
  }, [findAndModify, openSuccessModal]);


  const handleDelete = useCallback((id, message, table) => {
    openConfirmationModal(message, async () => {
      // 1. Actualización optimista en el estado local (remueve el elemento)
      setMvps(currentMvps => {
        const deleteItem = (items) => {
          return items.flatMap(item => {
            if (item.id === id) return []; // Elimina este item

            if (item.epics) {
              const updatedEpics = deleteItem(item.epics);
              if (updatedEpics.length === item.epics.length && updatedEpics.every((val, idx) => val === item.epics[idx])) {
                  return [item];
              }
              return [{ ...item, epics: updatedEpics }];
            }

            if (item.backend || item.frontend || item.database) {
                const categories = ['backend', 'frontend', 'database'];
                let updatedItem = { ...item };
                let changed = false;
                for (const category of categories) {
                    if (updatedItem[category]) {
                        const updatedCategory = deleteItem(updatedItem[category]);
                        if (updatedCategory.length !== updatedItem[category].length || updatedCategory.some((val, idx) => val !== updatedItem[category][idx])) {
                            updatedItem[category] = updatedCategory;
                            changed = true;
                        }
                    }
                }
                return [changed ? updatedItem : item];
            }

            if (item.userStories) {
              const updatedUserStories = deleteItem(item.userStories);
              if (updatedUserStories.length === item.userStories.length && updatedUserStories.every((val, idx) => val === item.userStories[idx])) {
                  return [item];
              }
              return [{ ...item, userStories: updatedUserStories }];
            }
            if (item.prs) { // Para PRs anidados en User Stories
              const updatedPrs = deleteItem(item.prs);
              if (updatedPrs.length === item.prs.length && updatedPrs.every((val, idx) => val === item.prs[idx])) {
                  return [item];
              }
              return [{ ...item, prs: updatedPrs }];
            }
            if (item.endpoints) { // Para Endpoints anidados en Components
              const updatedEndpoints = deleteItem(item.endpoints);
              if (updatedEndpoints.length === item.endpoints.length && updatedEndpoints.every((val, idx) => val === item.endpoints[idx])) {
                  return [item];
              }
              return [{ ...item, endpoints: updatedEndpoints }];
            }
            return [item]; // Mantener el item si no es el que se va a eliminar
          });
        };
        return deleteItem(currentMvps);
      });

      // 2. Persistir el cambio en la base de datos
      const { error } = await DataService.delete(table, id);
      if (error) {
        console.error(`Error deleting from ${table}:`, error);
        // TODO: Implementar lógica de rollback o resincronización en caso de fallo.
        openSuccessModal(`Error eliminando de ${table}. Los datos pueden no estar sincronizados.`);
      } else {
        openSuccessModal(`${table.charAt(0).toUpperCase() + table.slice(1)} eliminado correctamente.`);
      }
      closeConfirmationModal();
    });
  }, [openConfirmationModal, closeConfirmationModal, openSuccessModal]);


  const handleAddMvp = useCallback(async () => {
    const newMvpTempId = `temp-${Date.now()}`; // ID temporal para la actualización optimista
    const newEpicTempId = `temp-epic-${Date.now()}`;

    // 1. Actualización optimista: Añadir el nuevo MVP y Epic al estado local
    setMvps(currentMvps => [
      ...currentMvps,
      {
        id: newMvpTempId,
        name: 'Nuevo MVP (editar)',
        epics: [
          {
            id: newEpicTempId,
            name: 'Nueva Épica (editar)',
            gestor_tecnico: 'Asignar Gestor',
            mvp_id: newMvpTempId,
            backend: [],
            frontend: [],
            database: [],
          }
        ]
      }
    ]);

    // 2. Persistir en la base de datos
    const { data: newMvp, error: mvpError } = await DataService.insert('mvps', { name: 'Nuevo MVP (editar)' });
    if (mvpError || !newMvp) {
      console.error("Error creating MVP:", mvpError);
      // Revertir el cambio optimista si falla
      setMvps(currentMvps => currentMvps.filter(mvp => mvp.id !== newMvpTempId));
      openSuccessModal('Error creando nuevo MVP.');
      return;
    }

    const { data: newEpic, error: epicError } = await DataService.insert('epics', { name: 'Nueva Épica (editar)', gestor_tecnico: 'Asignar Gestor', mvp_id: newMvp.id });
    if (epicError || !newEpic) {
      console.error("Error creating Epic:", epicError);
      // Revertir solo la épica si falla, o forzar resync
      setMvps(currentMvps => currentMvps.map(mvp =>
        mvp.id === newMvpTempId ? { ...mvp, epics: mvp.epics.filter(epic => epic.id !== newEpicTempId) } : mvp
      ));
      openSuccessModal('Error creando Épica inicial para el MVP.');
      await DataService.delete('mvps', newMvp.id); // Limpiar el MVP si la épica falla
      return;
    }

    // 3. Reemplazar IDs temporales con IDs reales y actualizar el estado
    setMvps(currentMvps => currentMvps.map(mvp =>
      mvp.id === newMvpTempId
        ? {
            ...newMvp,
            epics: mvp.epics.map(epic =>
              epic.id === newEpicTempId ? { ...newEpic, backend: [], frontend: [], database: [] } : epic
            )
          }
        : mvp
    ));

    openSuccessModal('Nuevo MVP y Épica inicial han sido creados.');
    triggerScrollToId(`mvp-${newMvp.id}`);
  }, [openSuccessModal, triggerScrollToId]);

  const handleAddEpic = useCallback(async (mvpId) => {
    const newEpicTempId = `temp-epic-${Date.now()}`;

    // 1. Actualización optimista
    setMvps(currentMvps => findAndModify(currentMvps, mvpId, (mvp) => ({
      ...mvp,
      epics: [
        ...mvp.epics,
        {
          id: newEpicTempId,
          name: 'Nueva Épica (editar)',
          gestor_tecnico: 'Asignar Gestor',
          mvp_id: mvpId,
          backend: [],
          frontend: [],
          database: [],
        }
      ]
    })));

    // 2. Persistir
    const { data: newEpic, error } = await DataService.insert('epics', { name: 'Nueva Épica (editar)', gestor_tecnico: 'Asignar Gestor', mvp_id: mvpId });
    if (error || !newEpic) {
      console.error("Error creating epic:", error);
      // Revertir si falla
      setMvps(currentMvps => findAndModify(currentMvps, mvpId, (mvp) => ({
        ...mvp,
        epics: mvp.epics.filter(epic => epic.id !== newEpicTempId)
      })));
      openSuccessModal('Error creando nueva Épica.');
      return;
    }

    // 3. Reemplazar ID temporal
    setMvps(currentMvps => findAndModify(currentMvps, mvpId, (mvp) => ({
      ...mvp,
      epics: mvp.epics.map(epic =>
        epic.id === newEpicTempId ? { ...newEpic, backend: [], frontend: [], database: [] } : epic
      )
    })));

    openSuccessModal('Nueva Épica ha sido creada.');
    triggerScrollToId(`epic-${newEpic.id}`);
  }, [findAndModify, openSuccessModal, triggerScrollToId]);

  const handleAddComponent = useCallback(async (epicId, category) => {
    const newComponentTempId = `temp-comp-${Date.now()}`;
    const defaultSprint = filters.sprint !== 'all' ? parseInt(filters.sprint, 10) : 0;
    const newHuTempId = `temp-hu-${Date.now()}`;

    // 1. Actualización optimista
    setMvps(currentMvps => findAndModify(currentMvps, epicId, (epic) => ({
      ...epic,
      [category]: [
        ...(epic[category] || []),
        {
          id: newComponentTempId,
          epic_id: epicId,
          category,
          componente: 'Nuevo Componente',
          descripcion: 'Añade una descripción',
          estado: { dev: 'pending', qa: 'pending', prod: 'pending' },
          rama_desarrollo: 'feature/new',
          rama_integradora: 'release/new',
          commits: '[]',
          userStories: filters.sprint !== 'all' ? [{
            id: newHuTempId,
            component_id: newComponentTempId,
            sprint: defaultSprint,
            title: "Nueva HU (auto-generada)",
            description: "Añade una descripción...",
            responsable: "Asignar Responsable",
            change_type: 'Nuevo',
            prototype_url: '',
            unit_test_url: '',
            prs: []
          }] : [],
          endpoints: category === 'backend' ? [] : undefined, // Inicializar si es backend
        }
      ]
    })));

    // 2. Persistir el componente
    const { data: newComponent, error: componentError } = await DataService.insert('components', {
      epic_id: epicId,
      category,
      componente: 'Nuevo Componente',
      descripcion: 'Añade una descripción',
      estado: { dev: 'pending', qa: 'pending', prod: 'pending' },
      rama_desarrollo: 'feature/new',
      rama_integradora: 'release/new',
      commits: '[]',
    });

    if (componentError || !newComponent) {
      console.error("Error creating component:", componentError);
      setMvps(currentMvps => findAndModify(currentMvps, epicId, (epic) => ({
        ...epic,
        [category]: (epic[category] || []).filter(comp => comp.id !== newComponentTempId)
      })));
      openSuccessModal('Error creando nuevo componente.');
      return;
    }

    let createdHu = null;
    if (filters.sprint !== 'all') {
      const { data: huData, error: huError } = await DataService.insert('user_stories', {
        component_id: newComponent.id,
        sprint: defaultSprint,
        hu: JSON.stringify({ title: "Nueva HU (auto-generada)", description: "Añade una descripción..." }),
        responsable: "Asignar Responsable",
        change_type: 'Nuevo',
        prototype_url: '',
        unit_test_url: ''
      });
      if (huError || !huData) {
        console.error("Error creating default user story:", huError);
      } else {
          createdHu = {
            ...huData,
            title: "Nueva HU (auto-generada)", // Re-parsear el JSON para la representación
            description: "Añade una descripción...",
            prs: [] // Inicializar para evitar errores
          };
      }
    }

    // 3. Reemplazar ID temporal del componente y (opcionalmente) la HU
    setMvps(currentMvps => findAndModify(currentMvps, epicId, (epic) => ({
      ...epic,
      [category]: (epic[category] || []).map(comp => {
        if (comp.id === newComponentTempId) {
          const updatedComponent = { ...newComponent, userStories: createdHu ? [createdHu] : [], endpoints: category === 'backend' ? [] : undefined };
          return updatedComponent;
        }
        return comp;
      })
    })));

    openSuccessModal('Nuevo componente ha sido añadido.');
    triggerScrollToId(`component-${newComponent.id}`);
  }, [findAndModify, openSuccessModal, triggerScrollToId, filters.sprint]);

  const handleAddHu = useCallback(async (componentId) => {
    const newHuTempId = `temp-hu-${Date.now()}`;
    const defaultSprint = filters.sprint !== 'all' ? parseInt(filters.sprint, 10) : 0;

    // 1. Actualización optimista
    setMvps(currentMvps => findAndModify(currentMvps, componentId, (component) => ({
      ...component,
      userStories: [
        ...(component.userStories || []),
        {
          id: newHuTempId,
          component_id: componentId,
          sprint: defaultSprint,
          title: "Nueva HU",
          description: "Añade una descripción...",
          responsable: "Asignar Responsable",
          change_type: 'Nuevo',
          prototype_url: '',
          unit_test_url: '',
          prs: [] // Inicializar para evitar errores de map en UserStoryAccordion
        }
      ]
    })));

    // 2. Persistir
    const { data: newHu, error } = await DataService.insert('user_stories', {
      component_id: componentId,
      sprint: defaultSprint,
      hu: JSON.stringify({ title: "Nueva HU", description: "Añade una descripción..." }),
      responsable: "Asignar Responsable",
      change_type: 'Nuevo',
      prototype_url: '',
      unit_test_url: ''
    });

    if (error || !newHu) {
      console.error("Error creating user story:", error);
      // Revertir si falla
      setMvps(currentMvps => findAndModify(currentMvps, componentId, (component) => ({
        ...component,
        userStories: (component.userStories || []).filter(hu => hu.id !== newHuTempId)
      })));
      openSuccessModal('Error creando nueva HU.');
      return;
    }

    // 3. Reemplazar ID temporal
    setMvps(currentMvps => findAndModify(currentMvps, componentId, (component) => ({
      ...component,
      userStories: (component.userStories || []).map(hu =>
        hu.id === newHuTempId ? { ...newHu, title: "Nueva HU", description: "Añade una descripción...", prs: [] } : hu
      )
    })));
    openSuccessModal('Nueva HU ha sido añadida.');
  }, [findAndModify, openSuccessModal, filters.sprint]);

  const handleAddPr = useCallback(async (userStoryId) => {
    const newPrTempId = `temp-pr-${Date.now()}`;

    // 1. Actualización optimista
    setMvps(currentMvps => findAndModify(currentMvps, userStoryId, (userStory) => ({
      ...userStory,
      prs: [
        ...(userStory.prs || []),
        { id: newPrTempId, user_story_id: userStoryId, link: 'Nuevo PR (editar URL)' }
      ]
    })));

    // 2. Persistir
    const { data: newPr, error } = await DataService.insert('prs', {
      user_story_id: userStoryId,
      link: 'Nuevo PR (editar URL)'
    });

    if (error || !newPr) {
      console.error("Error creating PR:", error);
      // Revertir si falla
      setMvps(currentMvps => findAndModify(currentMvps, userStoryId, (userStory) => ({
        ...userStory,
        prs: (userStory.prs || []).filter(pr => pr.id !== newPrTempId)
      })));
      openSuccessModal('Error creando nuevo PR.');
      return;
    }

    // 3. Reemplazar ID temporal
    setMvps(currentMvps => findAndModify(currentMvps, userStoryId, (userStory) => ({
      ...userStory,
      prs: (userStory.prs || []).map(pr =>
        pr.id === newPrTempId ? newPr : pr
      )
    })));
    openSuccessModal('Nuevo PR ha sido añadido.');
  }, [findAndModify, openSuccessModal]);


  const handleAddEndpoint = useCallback(async (componentId) => {
    const newEndpointTempId = `temp-endpoint-${Date.now()}`;

    // 1. Actualización optimista
    setMvps(currentMvps => findAndModify(currentMvps, componentId, (component) => ({
      ...component,
      endpoints: [
        ...(component.endpoints || []),
        {
          id: newEndpointTempId,
          component_id: componentId,
          description: 'Nuevo endpoint (editar)',
          requires_url_permission: false,
          requires_user_permission: false,
        }
      ]
    })));

    // 2. Persistir
    const { data: newEndpoint, error } = await DataService.insert('endpoints', {
      component_id: componentId,
      description: 'Nuevo endpoint (editar)',
      requires_url_permission: false,
      requires_user_permission: false,
    });
    if (error || !newEndpoint) {
      console.error("Error creating endpoint:", error);
      // Revertir si falla
      setMvps(currentMvps => findAndModify(currentMvps, componentId, (component) => ({
        ...component,
        endpoints: (component.endpoints || []).filter(endpoint => endpoint.id !== newEndpointTempId)
      })));
      openSuccessModal('Error creando nuevo endpoint.');
      return;
    }

    // 3. Reemplazar ID temporal
    setMvps(currentMvps => findAndModify(currentMvps, componentId, (component) => ({
      ...component,
      endpoints: (component.endpoints || []).map(endpoint =>
        endpoint.id === newEndpointTempId ? newEndpoint : endpoint
      )
    })));
    openSuccessModal('Nuevo endpoint ha sido añadido.');
  }, [findAndModify, openSuccessModal]);


  // =====================================================================
  // FIN LÓGICA DE MANEJO DE CAMBIOS
  // =====================================================================

  const mvpOptions = useMemo(() => mvps.map(mvp => ({ id: mvp.id, name: mvp.name })), [mvps]);
  const gestorTecnicoOptions = useMemo(() => Array.from(new Set(mvps.flatMap(m => m.epics.map(e => e.gestor_tecnico)))).filter(Boolean).map(g => ({id: g, name: g})), [mvps]);
  const epicOptions = useMemo(() => {
    let sourceMvps = filters.mvp !== 'all' ? mvps.filter(m => m.id === filters.mvp) : mvps;
    return Array.from(new Set(sourceMvps.flatMap(m => m.epics.filter(e => filters.gestorTecnico === 'all' || e.gestor_tecnico === filters.gestorTecnico).map(e => JSON.stringify({id: e.id, name: e.name}))))).map(e => JSON.parse(e));
  }, [mvps, filters.mvp, filters.gestorTecnico]);
  const sprintOptions = useMemo(() => {
    let relevantEpics = mvps.flatMap(m => m.epics);
    if (filters.mvp !== 'all') relevantEpics = mvps.find(m => m.id === filters.mvp)?.epics || [];
    if (filters.gestorTecnico !== 'all') relevantEpics = relevantEpics.filter(e => e.gestor_tecnico === filters.gestorTecnico);
    if (filters.epic !== 'all') relevantEpics = relevantEpics.filter(e => e.id === filters.epic);
    const sprints = new Set(relevantEpics.flatMap(e => [...(e.backend || []), ...(e.frontend || []), ...(e.database || [])]).flatMap(c => c.userStories.map(hu => hu.sprint)).filter(Boolean));
    return Array.from(sprints).sort((a,b) => a-b).map(s => ({id: s, name: `Sprint ${s}`}));
  }, [mvps, filters.mvp, filters.gestorTecnico, filters.epic]);


  const handleFilterChange = useCallback((filterName, value) => {
    setFilters(current => {
      const newFilters = { ...current, [filterName]: value };
      if (filterName === 'mvp') { newFilters.gestorTecnico = 'all'; newFilters.epic = 'all'; newFilters.sprint = 'all'; }
      if (filterName === 'gestorTecnico') { newFilters.mvp = 'all'; newFilters.epic = 'all'; newFilters.sprint = 'all'; }
      if (filterName === 'epic') { newFilters.sprint = 'all'; }
      return newFilters;
    });
  }, []);

  const filteredMvps = useMemo(() => {
    return mvps.map(mvp => {
      if (filters.mvp !== 'all' && mvp.id !== filters.mvp) return null;
      let epics = mvp.epics || [];
      if (filters.gestorTecnico !== 'all') epics = epics.filter(e => e.gestor_tecnico === filters.gestorTecnico);
      if (filters.epic !== 'all') epics = epics.filter(e => e.id === filters.epic);
      if (filters.sprint !== 'all') {
        epics = epics.map(epic => {
          const filterComponents = (components) => (components || []).map(c => {
            const filteredHUs = (c.userStories || []).filter(hu => String(hu.sprint) === filters.sprint);
            return filteredHUs.length > 0 ? { ...c, userStories: filteredHUs } : null;
          }).filter(Boolean);
          const backend = filterComponents(epic.backend);
          const frontend = filterComponents(epic.frontend);
          const database = filterComponents(epic.database);
          if (backend.length === 0 && frontend.length === 0 && database.length === 0) return null;
          return { ...epic, backend, frontend, database };
        }).filter(Boolean);
      }
      if (epics.length === 0) return null;
      return { ...mvp, epics };
    }).filter(Boolean);
  }, [mvps, filters]);

  return {
    mvps: filteredMvps, // Se usan los MVPs filtrados aquí
    loadingData,
    filters,
    mvpOptions,
    gestorTecnicoOptions,
    epicOptions,
    sprintOptions,
    handleFilterChange,
    handleAddMvp,
    handleAddEpic,
    handleAddAddComponent: handleAddComponent, //  <--- Corregido aquí: Asegúrate de que el nombre sea `handleAddComponent`
    handleAddHu,
    handleAddPr,
    handleAddEndpoint,
    handleUpdate,
    handleDelete,
  };
};