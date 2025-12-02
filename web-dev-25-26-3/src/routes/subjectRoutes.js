const express = require("express");
const router = express.Router();
const AppDataSource = require("../config/database");

router.post("/", async (req, res) => {
  try {
    const { name, code, credits } = req.body;

    if (!name || !code || !credits) {
      return res.status(400).json({ error: "name, code, and credits are required" });
    }

    const subjectRepo = AppDataSource.getRepository("Subject");

    const existing = await subjectRepo.findOne({ where: { code } });
    if (existing) {
      return res.status(409).json({ error: "A subject with this code already exists" });
    }

    const subject = subjectRepo.create({ name, code, credits });
    await subjectRepo.save(subject);

    return res.status(201).json(subject);
  } catch (error) {
    console.error("Error creating subject:", error);
    res.status(500).json({ error: "Server error while creating subject" });
  }
});

router.get("/", async (req, res) => {
  try {
    const subjectRepo = AppDataSource.getRepository("Subject");
    const subjects = await subjectRepo.find({
      relations: ["students"],
    });

    res.json(subjects);
  } catch (error) {
    console.error("Error fetching subjects:", error);
    res.status(500).json({ error: "Server error while fetching subjects" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const subjectRepo = AppDataSource.getRepository("Subject");

    const subject = await subjectRepo.findOne({
      where: { id },
      relations: ["students"],
    });

    if (!subject) {
      return res.status(404).json({ error: "Subject not found" });
    }

    res.json(subject);
  } catch (error) {
    console.error("Error fetching subject:", error);
    res.status(500).json({ error: "Server error while fetching subject" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const { name, code, credits } = req.body;
    const id = parseInt(req.params.id);

    const subjectRepo = AppDataSource.getRepository("Subject");
    const subject = await subjectRepo.findOne({ where: { id } });

    if (!subject) {
      return res.status(404).json({ error: "Subject not found" });
    }

    if (code && code !== subject.code) {
      const exists = await subjectRepo.findOne({ where: { code } });
      if (exists) {
        return res.status(409).json({ error: "A subject with this code already exists" });
      }
    }

    if (name) subject.name = name;
    if (code) subject.code = code;
    if (credits !== undefined) subject.credits = credits;

    await subjectRepo.save(subject);

    res.json(subject);
  } catch (error) {
    console.error("Error updating subject:", error);
    res.status(500).json({ error: "Server error while updating subject" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);

    const subjectRepo = AppDataSource.getRepository("Subject");
    const subject = await subjectRepo.findOne({ where: { id } });

    if (!subject) {
      return res.status(404).json({ error: "Subject not found" });
    }

    await subjectRepo.remove(subject);

    return res.status(204).send();
  } catch (error) {
    console.error("Error deleting subject:", error);
    res.status(500).json({ error: "Server error while deleting subject" });
  }
});

module.exports = router;
