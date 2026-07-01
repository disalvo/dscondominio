angular.module('app')
    .controller('EmailsController', EmailsController);

EmailsController.$injector = ['$state','$scope', 'EmailsService', '$cookies', 'config', 'toaster', '$rootScope', 'ModalService', 'blockUI'];

function EmailsController($state, $scope, EmailsService, $cookies, config, toaster, $rootScope, ModalService, blockUI) {

    $scope.filtrar = filtrar;
    $scope.verEmail = verEmail;

    $scope.tituloCard = $state.current.ncyBreadcrumbLabel;
    $scope.filtro = {};

    let toasterTitle = 'Emails';

    init();

    function init() {
        $scope.optDatePicker = {
            start: "year",
            depth: "year",
            format: "MM/yyyy",
            arseFormats: ["MM/yyyy"]
        };
    }

    function filtrar() {
        if(angular.isUndefined($scope.filtro.referencia) || $scope.filtro.referencia === '') {
            toaster.error(toasterTitle, 'Selecione um mês de referência.');
            return false;
        }

        carregarGrid();
    }

    function carregarGrid() {
        let referencia = moment($scope.filtro.referencia);

        let filtro = {
            referencia: referencia.format('MM/YYYY')
        }

        $scope.gridConfig = {
            dataSource: {
                transport: {
                    read: function (options) {
                        EmailsService.GetList(filtro)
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
                            de: {type: "string"},
                            para: {type: "string"},
                            assunto: {type: "string"},
                            origem: {type: "string"},
                            data_ultimo_status: {type: "date"},
                            data_envio: {type: "date"},
                            data_aberto: {type: "date"},
                            data_clicado: {type: "date"},
                            statusStr: {type: "string"},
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
                    width: 50,
                    command: [
                        {
                            name: "verEmail",
                            text: '',
                            template:   '<button class="btn btn-sm btn-primary" ng-click="verEmail(dataItem.id)" title="Ver email">' +
                                        '     <i class="fa fa-envelope-o"></i>' +
                                        '</button>'
                        }
                    ]
                },
                {
                    field: "statusStr",
                    title: "Status",
                },
                {
                    field: "de",
                    title: "De"
                },
                {
                    field: "para",
                    title: "Para"
                },
                {
                    field: "assunto",
                    title: "Assunto"
                },
                {
                    field: "origem",
                    title: "Origem"
                },
                {
                    field: "data_ultimo_status",
                    title: "Data último status",
                    format: "{0:dd/MM/yyyy HH:mm:ss}"
                },
                {
                    field: "data_envio",
                    title: "Data de envio",
                    format: "{0:dd/MM/yyyy HH:mm:ss}"
                },
                {
                    field: "data_aberto",
                    title: "Data de abertura",
                    format: "{0:dd/MM/yyyy HH:mm:ss}"
                },
                {
                    field: "data_clicado",
                    title: "Data de clique",
                    format: "{0:dd/MM/yyyy HH:mm}"
                }
            ]
        };
    }

    function verEmail(id) {
        ModalService.showModal({
            templateUrl: "views/emails/detalhes.html",
            controller: "EmailsDetalhesController",
            bodyClass: 'modal-primary',
            preClose: (modal) => { modal.element.modal('hide'); },
            inputs: {
                id: id
            }
        }).then(function(modal) {
            modal.element.modal();
            modal.close.then(function() {});
        });
    }
}
