angular.module('app')
    .controller('ReservasListarAdmController', ReservasListarAdmController);

ReservasListarAdmController.$injector = ['$state','$scope', 'ReservasService', '$cookies', 'config', 'toaster', '$rootScope', '$timeout', 'blockUI', 'ModalService', 'UsuariosService'];

function ReservasListarAdmController($state, $scope, ReservasService, $cookies, config, toaster, $rootScope, $timeout, blockUI, ModalService, UsuariosService) {
    const perfil = $cookies.get('perfil');

    $scope.tituloCard = $state.current.ncyBreadcrumbLabel;
    $scope.calendarioOpt = {
        start: "year",
        depth: "year",
        format: 'MMMM yyyy'
    };
    $scope.filtro = {
        condominio: perfil !== 'A' ? $cookies.get('condominio') : '',
    };

    $scope.cancelar = cancelar;
    $scope.detalhes = detalhes;
    $scope.filtrar = filtrar;

    init();

    function filtrar() {
        if(angular.isUndefined($scope.filtro.condominio) || $scope.filtro.condominio === '') {
            toaster.error('Reservas', 'Selecione um condomínio.');
            return false;
        }

        if(angular.isUndefined($scope.filtro.data) || $scope.filtro.data === '') {
            toaster.error('Reservas', 'Selecione uma data.');
            return false;
        }

        initGrid();
    }

    function init() {
        blockUI.start('Carregando...');

        UsuariosService.GetCondominiosUsuario().then(
            function (r) {
                $scope.condominios = r.condominios;
                blockUI.stop();
            }
        );
    }

    function initGrid() {
        $scope.mainGridOptions = {
            excel: {
                allPages: true
            },
            dataSource: {
                transport: {
                    read: function (options) {
                        let params = {
                            data: moment($scope.filtro.data).format('MM/YYYY'),
                            condominio: $scope.filtro.condominio
                        };

                        ReservasService.GetAdmList(params)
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
                    template: '<button class="btn btn-sm btn-danger cancelar-reserva" ng-click="cancelar(dataItem.id)" ng-show="dataItem.podeCancelar === true"><i class="fa fa-times"></i></button>&nbsp;<button class="btn btn-sm btn-primary ver-detalhes" ng-click="detalhes(dataItem.id)"><i class="fa fa-search"></i></button>'
                },
                {
                    field: "data",
                    title: "Data",
                },
                {
                    field: 'dataSolicitacao',
                    title: 'Solicitado em'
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

    function detalhes(id) {
        ModalService.showModal({
            templateUrl: "views/reservas/detalhes.html",
            controller: "DetalhesReservaController",
            bodyClass: 'modal-primary',
            inputs: {
                reservaId: id
            }
        }).then(function(modal) {
            modal.element.modal();
        });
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
