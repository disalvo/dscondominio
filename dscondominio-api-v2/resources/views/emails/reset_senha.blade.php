<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Redefinição de Senha</title>
</head>
<body>
    <h2>Redefinição de Senha</h2>
    <p>Olá, {{ $usuario->nome }}!</p>
    <p>Recebemos uma solicitação de redefinição de senha para sua conta.</p>
    <p>Clique no link abaixo para criar uma nova senha:</p>
    <p>
        <a href="http://localhost:5173/reset-senha?token={{ $token }}">
            Redefinir minha senha
        </a>
    </p>
    <p>Este link expira em 1 hora.</p>
    <p>Caso não tenha solicitado a redefinição, ignore este email.</p>
    <br>
    <p>Atenciosamente,<br>{{ env('NOME_SISTEMA', 'DSCondominio') }}</p>
</body>
</html>
