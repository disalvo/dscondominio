angular.module('app')
    .controller('BoletosController', BoletosController);

BoletosController.$injector = ['$state','$scope', 'BoletosService', '$cookies', 'config', 'toaster', '$rootScope', 'ModalService'];

function BoletosController($state, $scope, BoletosService, $cookies, config, toaster, $rootScope, ModalService) {

    $scope.download = download;
    $scope.copiar   = copiar;

    $scope.tituloCard = $state.current.ncyBreadcrumbLabel;
    $scope.mainGridOptions = {
        dataSource: {
            transport: {
                read: function (options) {
                    BoletosService.GetList()
                        .then(function (r) {
                            options.success(r);
                        });
                }
            },
            schema: {
                model: {
                    id: "id",
                    fields: {
                        id: {type: "number"},
                        referencia: {type: "date"},
                        data_vencimento: {type: "date"},
                        valor: {type: "number"},
                        status: {type: "string"},
                        linhaDigitavel: {type: "string"},
                        descricao: {type: "string"}
                    }
                }
            },
            pageSize: 5
        },
        sortable: true,
        pageable: true,
        filterable: true,
        columns: [
            {
                field: "referencia",
                title: "Referência",
                format: "{0:MM/yyyy}"
            },
            {
                field: "descricao",
                title: "Descrição"
            },
            {
                field: "data_vencimento",
                title: "Data de vencimento",
                format: "{0:dd/MM/yyyy}"
            },
            {
                field: "valor",
                title: "Valor",
                format:"{0:c2}"
            },
            {
                field: "statusStr",
                title: "Situação",
            },
            {
                title: '',
                width: 120,
                command: [
                    {
                        name: "download",
                        text: '',
                        template:   '<button class="btn btn-sm btn-primary" ng-click="download(dataItem.download)" title="Download">' +
                                    '     <i class="fa fa-download"></i>' +
                                    '</button>',
                        visible: function(e) {
                            return e.status === 'em_aberto';
                        }
                    },
                    {
                        name: "copiarCodigoBarras",
                        text: '',
                        template:   '&nbsp; <button class="btn btn-sm btn-primary" ng-click="copiar(dataItem.linhaDigitavel)" title="Copiar código de barras">' +
                                    '     <i class="fa fa-barcode"></i>' +
                                    '</button>',
                        visible: function(e) {
                            return e.status === 'em_aberto';
                        }
                    }
                ]
            }
        ]
    };

    function download(arquivo) {
        let link = document.createElement('a');
        link.href = config.apiArquivos + arquivo.replace('arquivos/', '');
        link.target = '_blank';
        document.body.appendChild(link);
        link.click();
    }

    async function copiar(linhaDigitavel) {
        try {
            await navigator.clipboard.writeText(linhaDigitavel);
        }
        catch (err) {
            console.error('Failed to copy: ', err);
        }
    }
}