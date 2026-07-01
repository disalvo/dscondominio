angular.module('app')
    .controller('RecursosController', RecursosController);

RecursosController.$injector = ['$scope', 'RecursosService', '$cookies', 'toaster', 'ModalService', 'blockUI', 'UsuariosService'];

function RecursosController($scope, RecursosService, $cookies, toaster, ModalService, blockUI, UsuariosService) {

    $scope.recurso = {};

    if(angular.isDefined($cookies.get('condominio')))
        $scope.recurso.condominioId = $cookies.get('condominio');

    $scope.cadastrar = cadastrar;
    $scope.editar = editar;
    $scope.excluir = excluir;
    $scope.onSelectCondominio = onSelectCondominio;

    init();

    function init() {
        // carregando a lista de condominios que o usuário tem permissão
        if($scope.condominioId === undefined) {
            UsuariosService.GetCondominiosUsuario({usuario: $cookies.get('id')}).then(
                function (r) {
                    $scope.condominios = r.condominios;

                    if($scope.condominios.length === 1)
                        $scope.recurso.condominioId = $scope.condominios[0].id;

                    initGridRecursos();
                }
            );
        }
    }

    function onSelectCondominio() {
        initGridRecursos();
    }

    function initGridRecursos() {
        $scope.optGrid = {
            toolbar: [
                {
                    name: "cadastrar",
                    text: "Cadastrar",
                    template: '<button class="btn btn-sm btn-primary" ng-disabled="isNaN(recurso.condominioId) || recurso.condominioId === undefined" ng-click="cadastrar()" title="Cadastrar"><i class="fa fa-plus"></i> Cadastrar</button>'
                }
            ],
            columns: [
                {field: 'nome', title: 'Nome', filterable: { extra: false }},
                {field: 'agendamentoStr', title: 'Agendamento', filterable: { extra: false }},
                {field: 'termo_compromisso', title: 'Termo de compromisso', filterable: { extra: false }},
                {
                    width: '90px',
                    template: '<button class="btn btn-sm btn-primary" ng-click="editar(dataItem.id)" title="Editar"><i class="fa fa-pencil"></i></button> &nbsp;' +
                    '<button class="btn btn-sm btn-danger" ng-click="excluir(dataItem.id)" title="Excluir"><i class="fa fa-times"></i></button>'
                }
            ],
            dataSource: {
                transport: {
                    read: function (options) {
                        let params = {
                            condominio: $scope.recurso.condominioId
                        };

                        RecursosService.GetList(params).then(function (r) {
                            if(angular.isDefined(r.result))
                                options.success(r.result);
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

    function cadastrar() {
        if(isNaN($scope.recurso.condominioId))
            return false;

        ModalService.showModal({
            templateUrl: "views/recursos/cadastrar.html",
            controller: "RecursoCadastrarController",
            bodyClass: 'modal-primary',
            inputs: {
                id: undefined,
                condominioId: $scope.recurso.condominioId
            }
        }).then(function(modal) {
            modal.element.modal();
            modal.close.then(function(result) {
                if(result)
                    initGridRecursos();
            });
        });
    }

    function editar(id) {
        ModalService.showModal({
            templateUrl: "views/recursos/cadastrar.html",
            controller: "RecursoCadastrarController",
            bodyClass: 'modal-primary',
            inputs: {
                id: id,
                condominioId: $scope.recurso.condominioId
            }
        }).then(function(modal) {
            modal.element.modal();
            modal.close.then(function(result) {
                if(result)
                    initGridRecursos();
            });
        });
    }

    function excluir(id) {

        ModalService.showModal({
            templateUrl: "views/recursos/excluir.html",
            controller: "RecursoExcluirController",
            bodyClass: 'modal-danger',
            inputs: {
                id: id
            }
        }).then(function(modal) {
            modal.element.modal();
            modal.close.then(function(result) {
                if(result)
                    initGridRecursos();
            });
        });
    }
}