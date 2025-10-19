const express = require('express');
const router = express();
const Project = require('../models/Projects')
const cors = require('cors')

router.options('*', cors())

router.get('/projects', cors(), async (req, res) => {
  try {
    // Fetch all projects from the database
    const projects = await Project.find();

    // Send success response
    res.status(200).json({projects: projects });
  } catch (error) {
    console.error("Error fetching projects:", error);

    // Send error response
    res.status(500).json({ error: "An error occurred while fetching projects" });
  }
});

router.get("/projects/:id", cors(), async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ error: "Project not found" });
    }

    res.status(200).json({ project });
  } catch (error) {
    console.error("Error fetching project:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.get('/projects/delete-project/:id', cors(), async (req, res) => {
  try {
    const id = req.params.id;
    const project = await Project.findById(id);

    if (!project) {
      return res.status(404).json({ error: "Project not found" });
    }

    await Project.deleteOne({ _id: project._id });
    res.status(200).json({ msg: "Project successfully deleted" });
  } catch (error) {
    console.error("Error deleting project:", error);
    res.status(500).json({ error: error.message });
  }
});

router.post('/projects/add-project', cors(), async (req, res) => {
  try {
    const {
      title,
      description,
      documentation,
      liveLink,
      videoLink,
      codeLink,
      diagram,
      thumbImage
    } = req.body;

    const project = new Project({
      title,
      description,
      documentation,
      liveLink,
      videoLink,
      codeLink,
      diagram,
      thumbImage
    });

    await project.save();
    res.status(201).json({ msg: "Project successfully added" });
  } catch (error) {
    console.error("Error adding project:", error);
    res.status(500).json({ error: error.message });
  }
});

router.post('/projects/edit-project/:id', cors(), async (req, res) => {
  try {
    const id = req.params.id;
    const {
      title,
      description,
      documentation,
      liveLink,
      videoLink,
      codeLink,
      diagram,
      thumbImage
    } = req.body;

    const updatedProject = await Project.findOneAndUpdate(
      { _id: id },
      {
        title,
        description,
        documentation,
        liveLink,
        videoLink,
        codeLink,
        diagram,
        thumbImage
      },
      { new: true, runValidators: true }
    );

    if (!updatedProject) {
      return res.status(404).json({ error: "Project not found" });
    }

    res.status(200).json({ msg: "Project successfully updated" });
  } catch (error) {
    console.error("Error updating project:", error);
    res.status(500).json({ error: error.message });
  }
});


module.exports = router