<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Senha Alterada</title>
</head>
<body>
    <h2>Senha Alterada com Sucesso</h2>
    <p>Olá, {{ $usuario->nome }}!</p>
    <p>Sua senha foi alterada com sucesso.</p>
    <p>Caso não tenha realizado esta alteração, entre em contato com o administrador do sistema imediatamente.</p>
    <br>
    <p>Atenciosamente,<br>{{ env('NOME_SISTEMA', 'DSCondominio') }}</p>
</body>
</html>
