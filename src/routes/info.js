'use strict';

const { Router } = require('express');
const pkg = require('../../package.json');

const router = Router();

router.get('/', (_req, res) => {
  res.status(200).json({
    name: pkg.name,
    version: pkg.version,
    description: pkg.description,
    environment: process.env.NODE_ENV || 'development',
  });
});

module.exports = router;
