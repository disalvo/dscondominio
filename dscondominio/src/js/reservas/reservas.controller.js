angular.module('app')
    .controller('ReservasListarController', ReservasListarController);

ReservasListarController.$injector = ['$state','$scope', 'ReservasService', '$cookies', 'config', 'toaster', '$rootScope', '$timeout', 'blockUI', 'ModalService'];

function ReservasListarController($state, $scope, ReservasService, $cookies, config, toaster, $rootScope, $timeout, blockUI, ModalService) {

    $scope.tituloCard = $state.current.ncyBreadcrumbLabel;

    $scope.cancelar = cancelar;

    initGrid();

    function initGrid() {
        $scope.mainGridOptions = {
            excel: {
                allPages: true
            },
            dataSource: {
                transport: {
                    read: function (options) {
                        ReservasService.Get()
                            .then(function (r) {
                                options.success(r);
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
                    template: '<button class="btn btn-sm btn-danger cancelar-reserva" ng-click="cancelar(dataItem.id)" ng-show="dataItem.podeCancelar === true"><i class="fa fa-times"></i></button>'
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
                    field: "statusStr",
                    title: "Situação",
                    filterable: {
                        operators: {
                            string: {
                                eq: "É igual a",
                                neq: "Não é igual a",
                                contains: "Contêm",
                                doesnotcontain: "Não contêm"
                            }
                        }
                    }
                }
            ]
        };
    }

    function cancelar(id) {
        ModalService.showModal({
            templateUrl: "views/reservas/cancelar-reserva.html",
            controller: "CancelarReservaController",
            bodyClass: 'modal-danger',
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
