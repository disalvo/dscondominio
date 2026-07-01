<!doctype html>
<html>
<head>
    <meta http-equiv="Content-Type" content="text/html; charset=UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <link rel="stylesheet" href="https://unpkg.com/purecss@2.0.3/build/pure-min.css" integrity="sha384-cg6SkqEOCV1NbJoCu11+bm0NvBRc8IYLRGXkmNrqUBfTjmMYwNKPWBTIKyw9mHNJ" crossorigin="anonymous">

    <style rel="stylesheet" type="text/css">
        table thead tr th,
        table tbody tr td {
            font-size: 13px !important;
        }
    </style>
</head>

<body>
    <table class="pure-table pure-table-bordered" style="width: 100%">
        <tbody>
        <tr>
            <td style="width: 20%;">
                <img class="logo-relatorio img-responsive"
                     src="https://ik.imagekit.io/z4c0t2xji8/santel-email__u4x7pfAf.png"
                     alt="" style=""/>
            </td>
            <td style="width: 60%;">
                <span style="display: block; font-size: 12px;">
                    <strong style="font-size: 15px;">{{$condominio}}</strong><br />
                    <strong style="font-size: 13px;">SANTEL Imóveis - Imobiliária e Administradora de Imóveis</strong>
                </span>
            </td>
            <td style="width: 20%;">
                <span style="font-size: 11px;">Gerado em: <?php echo date('d/m/Y H:i:s'); ?></span>
            </td>
        </tr>
        <tr class="pure-table-odd">
            <td colspan="3" style="text-align: center;">
                <strong style="font-size: 15px;">RELATÓRIO DE VOTAÇÃO/ENQUETE</strong>
            </td>
        </tr>
        </tbody>
    </table>
    <table class="pure-table pure-table-bordered" style="width: 100%; margin-top: 10px;">
        <thead>
        <tr>
            <th style="text-align: center;" colspan="3">{{$enquete->titulo}}</th>
        </tr>
        <tr>
            <th>Opção</th>
            <th>Votos</th>
            <th>%</th>
        </tr>
        </thead>
        <tbody>
        @foreach ($resumo as $r)
            <tr>
                <td>{{ $r->opcao }}</td>
                <td>{{ $r->votos }}</td>
                <td>{{ $r->percentual }}</td>
            </tr>
        @endforeach
            <tr>
                <td colspan="3" style="text-align:center">
                    Participantes: {{$totalVotos}} de {{$qtdeUnidades}} ({{ ($totalVotos*100/$qtdeUnidades) }} %)
                </td>
            </tr>
        </tbody>
    </table>

    {{--<table class="pure-table table-despesas-total" style="width: 100%;">
        <tbody>
        <tr>
            <td colspan="2">
                <strong>TOTAL GERAL</strong>
            </td>
            <td style="text-align: right; width: 20%;">
                <strong>{{ number_format((float) $total, 2, ',', '') }}</strong>
            </td>
        </tr>
        </tbody>
    </table>--}}
    <table class="pure-table pure-table-bordered" style="width: 100%; margin-top: 10px;">
        <thead>
            <tr>
                <th colspan="6" style="text-align: center;">VOTOS POR UNIDADE</th>
            </tr>
            <tr>
                <th style="width: 20%;">MORADOR</th>
                <th style="width: 5%;">BLOCO</th>
                <th style="width: 5%;">UNIDADE</th>
                <th style="width: 20%;">VOTO</th>
                <th style="width: 15%;">DATA</th>
                <th style="width: 35%;">DISPOSITIVO</th>
            </tr>
        </thead>
        <tbody>
            @foreach ($relatorio as $r)
            <tr>
                <td>{{ $r->nome }}</td>
                <td>{{ $r->bloco }}</td>
                <td>{{ $r->unidade }}</td>
                <td>{{ $r->voto }}</td>
                <td>{{ $r->registrado_em }}</td>
                <td>{{ $r->ip }} {{$r->dados}}</td>
            </tr>
            @endforeach
        </tbody>
    </table>
</body>

</html>