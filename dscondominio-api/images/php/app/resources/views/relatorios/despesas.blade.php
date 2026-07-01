<!doctype html>
<html>
<head>
    <meta http-equiv="Content-Type" content="text/html; charset=UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <link rel="stylesheet" href="https://unpkg.com/purecss@1.0.0/build/pure-min.css" integrity="sha384-nn4HPE8lTHyVtfCBi5yW9d20FjT8BJwUXyWZT9InLYax14RDjBj46LmSztkmNP9w" crossorigin="anonymous">

    <style rel="stylesheet" type="text/css">
        .table-border thead tr th {
            border: 1px solid black;
        }

        .table-despesas {
            margin-top: 2px;
            font-size: 12px;
        }

        .table-despesas-total {
            font-size: 12px;
            margin-top: 2px;
        }

        .desc-top-left {
            width: 100%;
            display: inline-block;
            font-size: 12px;
            font-weight: bold;
            text-align: left;
        }

        .desc-bottom-right {
            width: 100%;
            font-size: 12px;
            display: block;
            text-align: right;
        }

        .info-condominio {
            margin-top: 10px;
            font-size: 12px;
        }
    </style>
</head>

<body>

    <table class="pure-table pure-table-bordered" style="width: 100%;">
        <tbody>
        <tr>
            <td rowspan="4" style="width: 72%;">
                <div class="pure-g">
                    <div class="pure-u-2-5">
                        <img class="logo-relatorio img-responsive"
                             src="https://www.santelimoveis.com.br/wp-content/themes/heavenly/images/logo-santel-imoveis.png"
                             alt="" style="width: 120px;"/>
                    </div>
                    <div class="pure-u-3-5">
                        <span style="display: block; font-size: 12px;">
                            <strong>SANTEL Imóveis</strong> <br />
                            <strong>Imobiliária e Administradora de Imóveis</strong> <br />
                            Rua Francisco Iasi, 137 <br />
                            Pinheiros <br />
                            São Paulo - SP <br />
                            (11) 3097 9341
                        </span>
                    </div>
                </div>
                <div class="pure-g info-condominio" style="margin-top: 10px;">
                    <div class="pure-u-5-5">
                        <strong>CONDOMÍNIO:</strong> {{ $condominio['nome'] }} <br />
                    </div>
                    {{--<div class="pure-u-1-5">
                        <strong>CEP:</strong> {{ $condominio['cep'] }} <br />
                    </div>--}}
                </div>
                {{--<div class="pure-g info-condominio" style="margin-top: 0; margin-bottom: 0;">
                    <div class="pure-u-3-5">
                        <strong>ENDEREÇO:</strong> {{ $condominio['endereco'] }}
                    </div>
                    <div class="pure-u-2-5">
                        <strong>CIDADE:</strong> {{ $condominio['cidade'] }}/{{ $condominio['uf'] }} <br />
                    </div>
                </div>--}}
            </td>
            <td style="width: 27%;">
                <strong style="font-size: 12px;">RELATÓRIO DE DESPESAS</strong>
            </td>
        </tr>
        <tr>
            <td>
                <span class="desc-top-left">EMISSÃO</span>
                <span class="desc-bottom-right">{{ $emissao }}</span>
            </td>
        </tr>
        <tr>
            <td>
                <span class="desc-top-left">COMPETÊNCIA</span>
                <span class="desc-bottom-right">{{ $competencia }}</span>
            </td>
        </tr>
        <tr>
            <td>
                <span class="desc-top-left">TOTAL</span>
                <span class="desc-bottom-right">R$ {{ number_format($total, 2, ',', '') }}</span>
            </td>
        </tr>
        </tbody>
    </table>

    <table class="pure-table table-despesas" style="width: 100%;">
        <thead>
            <tr>
                <th style="width: 60%;">DESCRIÇÃO</th>
                <th style="width: 20%;">QUANTIDADE</th>
                <th style="width: 20%;">VALOR (R$)</th>
            </tr>
        </thead>
        <tbody>
            @foreach ($somatorio as $categoria => $s)
            <tr>
                <td>
                    <strong>{{ $categoria }}</strong>
                </td>
                <td></td>
                <td></td>
            </tr>
                @foreach($despesas[$categoria] as $d)
                <tr>
                    <td>
                        <span style="margin-left: 30px;">{{ $d->descricao }}</span>
                    </td>
                    <td style="text-align: right;">{{ $d->qtde }}</td>
                    <td style="text-align: right;">{{ number_format($d->total, 2, ',', '') }}</td>
                </tr>
                @endforeach

                <tr>
                    <td>
                        <strong style="margin-left: 30px;">TOTAL DO SERVIÇO</strong>
                    </td>
                    <td></td>
                    <td style="text-align: right;">
                        <strong>{{ number_format((float) $s, 2, ',', '') }}</strong>
                    </td>
                </tr>
            @endforeach
        </tbody>
    </table>
    <table class="pure-table table-despesas-total" style="width: 100%;">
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
    </table>
</body>

</html>