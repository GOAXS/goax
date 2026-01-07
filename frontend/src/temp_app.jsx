  useEffect(() => {
    // Fetch current project
    fetch('http://35.212.62.247:8000/api/projects/current')
      .then(res => res.json())
      .then(data => setSelectedProject(data.name))
    
    // Fetch projects list
    fetch('http://35.212.62.247:8000/api/projects')
      .then(res => res.json())
      .then(data => setProjects(data.projects))
    
    fetch('http://35.212.62.247:8000/api/filesystem/tree')
      .then(res => res.json())
      .then(data => setFileTree(data.tree))
    
    fetch('http://35.212.62.247:8000/api/filesystem/stats')
      .then(res => res.json())
      .then(data => setStats(data))
  }, [])
