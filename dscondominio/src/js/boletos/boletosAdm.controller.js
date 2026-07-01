angular.module('app')
    .controller('BoletosAdmController', BoletosAdmController);

BoletosAdmController.$injector = ['$state','$scope', 'BoletosService', '$cookies', 'config', 'toaster', '$rootScope', 'ModalService', 'blockUI', 'UsuariosService'];

function BoletosAdmController($state, $scope, BoletosService, $cookies, config, toaster, $rootScope, ModalService, blockUI, UsuariosService) {

    $scope.filtrar = filtrar;
    $scope.excluir = excluir;
    $scope.alterarSituacaoPago = alterarSituacaoPago;
    $scope.alterarSituacaoEmAberto = alterarSituacaoEmAberto;

    $scope.tituloCard = $state.current.ncyBreadcrumbLabel;
    $scope.filtro = {};

    let toasterTitle = 'Boletos';

    init();

    function init() {
        blockUI.start('Carregando...');
        UsuariosService.GetCondominiosByEmpresaUsuario().then(
            function (r) {
                $scope.condominios = r;
                blockUI.stop();
            }
        );

        $scope.optDatePicker = {
            start: "year",
            depth: "year",
            format: "MM/yyyy",
            arseFormats: ["MM/yyyy"]
        };
    }

    function filtrar() {
        if(angular.isUndefined($scope.filtro.condominio) || $scope.filtro.condominio === '') {
            toaster.error('Boletos', 'Selecione um condomínio.');
            return false;
        }

        if(angular.isUndefined($scope.filtro.referencia) || $scope.filtro.referencia === '') {
            toaster.error('Boletos', 'Selecione uma data de referência.');
            return false;
        }

        carregarGrid();
    }

    function carregarGrid() {
        let referencia = moment($scope.filtro.referencia);

        let filtro = {
            condominio: $scope.filtro.condominio,
            referencia: referencia.format('MM/YYYY')
        }
        $scope.gridConfig = {
            dataSource: {
                transport: {
                    read: function (options) {
                        BoletosService.GetAdmList(filtro)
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
                            bloco: {type: "string"},
                            unidade: {type: "string"},
                            numero_recibo: {type: "string"},
                            referencia: {type: "date"},
                            referenciaStr: {type: "string"},
                            data_vencimento: {type: "date"},
                            valor: {type: "number"},
                            status: {type: "string"},
                            descricao: {type: "string"},
                            data_envio: {type: "date"},
                        }
                    }
                },
                pageSize: 20
            },
            height: 600,
            sortable: true,
            pageable: true,
            scrollable: true,
            resizable: true,
            filterable: {
                extra: false
            },
            columns: [
                {
                    title: '',
                    width: 100,
                    command: [
                        {
                            name: "apagar",
                            text: '',
                            template:   '<button class="btn btn-sm btn-danger" ng-click="excluir(dataItem.id)" title="Apagar boleto">' +
                                '     <i class="fa fa-times"></i>' +
                                '</button>'
                        },
                        {
                            name: "pago",
                            text: '',
                            template:   '&nbsp;<button class="btn btn-sm btn-primary" ng-click="alterarSituacaoPago(dataItem.id)" title="Definir como Pago">' +
                                '     <i class="fa fa-check-circle"></i>' +
                                '</button>',
                            visible: function(e) {
                                return e.status === 'em_aberto';
                            }
                        },
                        {
                            name: "em_aberto",
                            text: '',
                            template:   '&nbsp;<button class="btn btn-sm btn-primary" ng-click="alterarSituacaoEmAberto(dataItem.id)" title="Definir como Em aberto">' +
                                '     <i class="fa fa-hourglass-half"></i>' +
                                '</button>',
                            visible: function(e) {
                                return e.status === 'pago';
                            }
                        }
                    ]
                },
                {
                    field: "referenciaStr",
                    title: "Referência",
                },
                {
                    field: "bloco",
                    title: "Bloco"
                },
                {
                    field: "unidade",
                    title: "Unidade"
                },
                {
                    field: "numero_recibo",
                    title: "Recibo"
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
                    field: "data_envio",
                    title: "Data de envio",
                    format: "{0:dd/MM/yyyy}"
                }
            ]
        };
    }

    function excluir(id) {
        if(confirm('Tem certeza que deseja excluir este boleto?')) {
            blockUI.start('Excluindo boleto...');

            BoletosService.Delete(id)
                .then(
                    function () {
                        toaster.pop('success', toasterTitle, "Boleto excluído com sucesso.");
                        filtrar();
                        blockUI.stop();
                    },
                    function (r) {
                        toaster.pop('error', toasterTitle, "Erro ao excluir boleto, tente novamente.");
                    }
                );
        }

        return false;
    }

    function alterarSituacaoPago(id) {
        if(confirm('Tem certeza que deseja definir este boleto como "Pago"?')) {
            alterarSituacao(id, 'pago');
        }
    }

    function alterarSituacaoEmAberto(id) {
        if(confirm('Tem certeza que deseja definir este boleto como "Em aberto"?')) {
            alterarSituacao(id, 'em_aberto');
        }
    }

    function alterarSituacao(id, status) {
        blockUI.start('Processando...');
        BoletosService.Update(id, {status: status})
            .then(
                function () {
                    toaster.pop('success', toasterTitle, "Boleto alterado com sucesso.");
                    filtrar();
                    blockUI.stop();
                },
                function (r) {
                    toaster.pop('error', toasterTitle, "Erro ao alterar boleto, tente novamente.");
                }
            );
    }
}
