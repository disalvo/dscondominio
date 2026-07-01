angular.module('app')
    .controller('DashboardController', DashboardController);

DashboardController.$injector = ['$state','$scope', '$cookies', 'toaster', '$timeout', 'blockUI', 'ReservasService', 'ModalService', 'DashboardService', 'config', 'EnquetesService'];

function DashboardController($state, $scope, $cookies, toaster, $timeout, blockUI, ReservasService, ModalService, DashboardService, config, EnquetesService) {

    $scope.confirmar = confirmar;
    $scope.rejeitar = rejeitar;
    $scope.download = download;
    $scope.copiar = copiar;
    $scope.votarEnquete = votarEnquete;
    $scope.proximaEnquete = proximaEnquete;

    $scope.load = {
        enquetes: true,
        reservas: true,
        boletos: true,
    };
    $scope.enquetes = [];
    $scope.enquete = undefined;
    $scope.zelador = {
        countReservasAguardandoVistoria: 0
    }

    init();

    function init() {
        switch($cookies.get('perfil')) {
            case 'A':
                //carregarRelatorioMensalDespesas();
                carregarReservasPendentes();
                break;

            case 'Z':
                carregarDashBoardZelador();
                break;

            case 'S':
                carregarRelatorioMensalDespesas();
                carregarReservasPendentes();
                break;

            default: // Morador
                carregarReservasMorador();
                carregarBoletosMorador();
                carregarEnquetesMorador();
                //carregarRelatorioMensalDespesas();
                break;
        }


    }

    function carregarRelatorioMensalDespesas() {
        DashboardService.RelatorioMensalDespesas().then(function (r) {
            $scope.despesas = r;
        });
    }

    function carregarReservasPendentes() {
        $scope.optGridReservasPendentes = {
            columns: [
                {
                    width: '90px',
                    template: '<button class="btn btn-sm btn-success confirmar-reserva" ng-click="confirmar(dataItem.id)"><i class="fa fa-check"></i></button> &nbsp;' +
                    '<button class="btn btn-sm btn-danger rejeitar-reserva" ng-click="rejeitar(dataItem.id)"><i class="fa fa-times"></i></button>'
                },
                {field: 'data', title: 'Data', width: '110px', filterable: { extra: false }},
                {field: 'horario', title: 'Horario', width: '130px', filterable: { extra: false }},
                {field: 'recurso', title: 'Área Comum', width: '155px', filterable: {extra: false}},
                {field: 'condominio', title: 'Condomínio', width: '190px', filterable: {extra: false}},
                {field: 'solicitante', title: 'Solicitante', width: '190px', filterable: {extra: false}},
                {field: 'bloco', title: 'Bloco', width: '110px', filterable: {extra: false}},
                {field: 'unidade', title: 'Unidade', width: '125px', filterable: {extra: false}},
                {field: 'solicitado_em', title: 'Solicitado em', width: '150px', filterable: false},
            ],
            dataSource: {
                transport: {
                    read: function (options) {
                        kendo.ui.progress(jQuery('#gridReservasPendentes'), true);

                        let params = {
                            'usuario': $cookies.get('id')
                        };

                        ReservasService.BuscarReservasPendentes(params).then(function (r) {
                            options.success(r.result);
                            kendo.ui.progress(jQuery('#gridReservasPendentes'), false);
                        });
                    }
                },
                schema: {
                    model: {
                        id: "id"
                    }
                },
                pageSize: 5
            },
            sortable: true,
            filterable: true,
            pageable: {
                input: false,
                numeric: false
            }
        };
    }

    function carregarReservasMorador() {
        $scope.load.reservas = true;

        DashboardService.ReservasMorador().then(function (r) {
            $scope.reservas = r;
            $scope.load.reservas = false;
        });
    }

    function carregarBoletosMorador() {
        $scope.load.boletos = true;

        DashboardService.BoletosMorador().then(function (r) {
            $scope.boletos = r;
            $scope.load.boletos = false;
        });
    }

    function carregarEnquetesMorador() {
        $scope.load.enquetes = true;

        DashboardService.EnquetesMorador().then(function (r) {
            $scope.enquete = undefined;
            $scope.enquetes = [];

            if(r.length > 0) {
                $scope.enquetes = r.filter((e) => {
                    return angular.isUndefined(e.opcao_selecionada) || e.opcao_selecionada === null;
                });

                if($scope.enquetes.length > 0) {
                    $scope.enquete = $scope.enquetes[0];
                    $scope.enquete.opcaoSelecionada = "";
                }
            }

            $scope.load.enquetes = false;
        });
    }

    function carregarDashBoardZelador() {
        blockUI.start('Carregando...');

        DashboardService.Zelador().then(function (r) {
            if (r) {
                $scope.zelador.countReservasAguardandoVistoria = r.countReservasAguardandoVistoria;
            }

            blockUI.stop();
        });
    }

    function confirmar(reservaId) {
        ModalService.showModal({
            templateUrl: "views/reservas/confirmar-reserva.html",
            controller: "ConfirmarReservaController",
            bodyClass: 'modal-success',
            inputs: {
                reservaId: reservaId
            }
        }).then(function(modal) {
            modal.element.modal();
            modal.close.then(function(result) {
                if(result)
                    carregarReservasPendentes();
            });
        });
    }

    function rejeitar(reservaId) {
        ModalService.showModal({
            templateUrl: "views/reservas/cancelar-reserva.html",
            controller: "CancelarReservaController",
            bodyClass: 'modal-danger',
            inputs: {
                reservaId: reservaId
            }
        }).then(function(modal) {
            modal.element.modal();
            modal.close.then(function(result) {
                if(result)
                    carregarReservasPendentes();
            });
        });
    }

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

    function votarEnquete() {
        ModalService.showModal({
            templateUrl: "views/common/yesno.html",
            controller: "YesNoController",
            inputs: {
                config: {
                    msg: "Tem certeza que deseja votar nesta opção? Seu voto não poderá mais ser alterado."
                }
            }
        }).then(function(modal) {
            modal.element.modal();
            modal.close.then(function(result) {
                if(result) {
                    blockUI.start('Registrando voto...');
                    let obj = {
                        enquete_id: $scope.enquete.id,
                        opcao_id: $scope.enquete.opcaoSelecionada
                    };

                    EnquetesService
                        .Votar(obj)
                        .then(
                            function (r) {
                                $scope.enquete = {};
                                $timeout(function () {
                                    blockUI.stop();
                                    toaster.pop('success', 'Enquete', 'Voto registrado com sucesso.');
                                    carregarEnquetesMorador();
                                }, 0);
                            });
                }
            });
        });
    }

    function proximaEnquete() {

    }
}
