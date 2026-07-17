const userModel = require('../models/userModel');
const { runCycle } = require('../services/schedulerService');

function isValidPhone(phone) {
  const digits = String(phone).replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 13;
}

async function register(req, res) {
  try {
    const { name, phoneNumber } = req.body;

    if (!phoneNumber || !isValidPhone(phoneNumber)) {
      return res.status(400).json({ error: 'Numero de WhatsApp invalido. Use DDD + numero, ex: 11999999999' });
    }

    const user = await userModel.createUser({ name, phoneNumber });
    return res.status(201).json({
      message: 'Cadastro realizado! Você vai receber notícias verificadas a cada 12h.',
      user
    });
  } catch (err) {
    console.error('[userController.register]', err);
    return res.status(500).json({ error: 'Erro ao cadastrar usuario.' });
  }
}

async function list(req, res) {
  try {
    const users = await userModel.listUsers();
    return res.json(users);
  } catch (err) {
    console.error('[userController.list]', err);
    return res.status(500).json({ error: 'Erro ao listar usuarios.' });
  }
}

async function unsubscribe(req, res) {
  try {
    const { phoneNumber } = req.body;
    if (!phoneNumber) {
      return res.status(400).json({ error: 'phoneNumber e obrigatorio.' });
    }
    await userModel.deactivateUser(phoneNumber);
    return res.json({ message: 'Numero descadastrado com sucesso.' });
  } catch (err) {
    console.error('[userController.unsubscribe]', err);
    return res.status(500).json({ error: 'Erro ao descadastrar usuario.' });
  }
}

// Endpoint manual pra disparar um ciclo de envio agora (util pra demonstrar pra chefe)
async function triggerNow(req, res) {
  try {
    await runCycle();
    return res.json({ message: 'Ciclo de envio disparado manualmente.' });
  } catch (err) {
    console.error('[userController.triggerNow]', err);
    return res.status(500).json({ error: 'Erro ao disparar ciclo.' });
  }
}

module.exports = { register, list, unsubscribe, triggerNow };
