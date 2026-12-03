const express = require("express");
const { z } = require("zod");
const controller = require("./auth.controller");
const { validate, stringObrigatoria } = require("../../shared/validate");
const { autenticar } = require("../../shared/auth");
const { limitesLogin } = require("../../shared/limites");

const router = express.Router();

router.use((req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});

const loginSchema = z.object({
  email: stringObrigatoria("Informe o e-mail.").trim().toLowerCase().email("Informe um e-mail válido."),
  senha: stringObrigatoria("Informe a senha.").min(1, "Informe a senha.")
});

const trocarSenhaSchema = z.object({
  senha_atual: stringObrigatoria("Informe a senha atual.").min(1, "Informe a senha atual."),
  nova_senha: stringObrigatoria("Informe a nova senha.")
    .min(8, "A nova senha deve ter pelo menos 8 caracteres.")
    .regex(/[A-Za-z]/, "A nova senha precisa ter pelo menos uma letra.")
    .regex(/[0-9]/, "A nova senha precisa ter pelo menos um número.")
    .refine((senha) => Buffer.byteLength(senha, "utf8") <= 72, "A nova senha ultrapassa o limite de 72 bytes.")
});

router.post("/login", ...limitesLogin, validate({ body: loginSchema }), controller.login);
router.post("/refresh", controller.renovar); // usa o cookie, não o token
router.post("/logout", controller.sair);
router.get("/me", autenticar, controller.eu);
router.patch("/senha", autenticar, validate({ body: trocarSenhaSchema }), controller.trocarSenha);

module.exports = router;
