const express = require('express');
const router = express.Router();
const dealsController = require('../controllers/dealsController.js');

router.get('/', dealsController.getDeals);
// Leva o usuário direto à página da oferta na loja (resolve o redirect da CheapShark).
router.get('/redirect', dealsController.redirectToStore);

module.exports = router;