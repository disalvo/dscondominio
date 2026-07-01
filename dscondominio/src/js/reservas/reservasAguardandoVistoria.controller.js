angular.module('app')
    .controller('ReservasAguardandoVisoriaController', ReservasAguardandoVisoriaController);

ReservasAguardandoVisoriaController.$injector = ['$state','$scope', 'ReservasService', '$cookies', 'config', 'toaster', '$rootScope', '$timeout', 'blockUI', 'ModalService'];

function ReservasAguardandoVisoriaController($state, $scope, ReservasService, $cookies, config, toaster, $rootScope, $timeout, blockUI, ModalService) {

    $scope.tituloCard = $state.current.ncyBreadcrumbLabel;
    $scope.filtro = {};

    $scope.realizarVistoria = realizarVistoria;

    init();

    function init() {
        blockUI.start('Carregando...');

        initGrid();
    }

    function initGrid() {
        $scope.mainGridOptions = {
            excel: {
                allPages: true
            },
            dataSource: {
                transport: {
                    read: function (options) {
                        let params = {}

                        ReservasService.GetReservasAguardandoVistoriaList(params)
                            .then(function (r) {
                                options.success(r);
                                blockUI.stop();
                            });
                    }
                },
                schema: {
                    model: {
                        id: "id",
                        fields: {
                            id: { type: "number" },
                            data: { type: "string"},
                            recurso: { type: "string" },
                            status: { type: "string" },
                        }
                    }
                },
                pageSize: 10
            },
            sortable: true,
            pageable: true,
            filterable: {
                extra: false,
                operators: {
                    string: {
                        eq: "É igual a",
                        neq: "Não é igual a"
                    }
                }
            },
            columns: [
                {
                    width: '55px',
                    template: '<button class="btn btn-primary btn-sm vistoria" ng-click="realizarVistoria(dataItem.id)"><i class="fa fa-check-circle"></i></button>'
                },
                {
                    field: "data",
                    title: "Data",
                },
                {
                    field: "horario",
                    title: "Horário",
                },
                {
                    field: "recurso",
                    title: "Recurso",
                    filterable: {
                        operators: {
                            string: {
                                contains: "Contêm",
                                doesnotcontain: "Não contêm"
                            }
                        }
                    }
                },
                {
                    field: "solicitante",
                    title: "Solicitante",
                    filterable: {
                        operators: {
                            string: {
                                contains: "Contêm",
                                doesnotcontain: "Não contêm"
                            }
                        }
                    }
                }
            ]
        };
    }

    function realizarVistoria(id) {
        ModalService.showModal({
            templateUrl: "views/reservas/vistoria.html",
            controller: "ReservaVistoriaController",
            bodyClass: 'modal-primary',
            inputs: {
                reservaId: id
            }
        }).then(function(modal) {
            modal.element.modal();
            modal.close.then(function(result) {
                if(result) {
                    initGrid();
                }
            });
        });
    }
}
