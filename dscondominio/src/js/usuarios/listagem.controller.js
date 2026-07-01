angular.module('app')
    .controller('UsuariosListagemController', UsuariosListagemController);

UsuariosListagemController.$injector = ['$state','$scope', '$cookies', 'toaster', '$timeout', 'blockUI', 'UsuariosService', 'ModalService'];

function UsuariosListagemController($state, $scope, $cookies, toaster, $timeout, blockUI, UsuariosService, ModalService) {

    $scope.tituloCard = $state.current.ncyBreadcrumbLabel;
    $scope.condominios = [];
    $scope.filtro = {};

    $scope.filtrar = filtrar;
    $scope.excluir = excluir;
    $scope.alterarPerfil = alterarPerfil;
    $scope.adicionar = adicionar;

    init();

    function init() {
        blockUI.start('Carregando...');
        UsuariosService.GetCondominiosUsuario().then(
            function (r) {
                $scope.condominios = r.condominios;
                blockUI.stop();
            }
        );
    }

    function carregarGrid() {
        $scope.gridConfig = {
            toolbar: [
                {
                    name: 'adicionar',
                    template: '<a class="btn btn-primary" ng-click="adicionar()" style="color: white;">' +
                        '<i class="fa fa-plus"></i> Adicionar' +
                        '</a>'
                }/*,
                {
                    name: 'excluir',
                    template: '&nbsp; <a class="btn btn-danger" ng-click="excluirEmMassa()" style="color: white;">' +
                        '<i class="fa fa-times"></i> Excluir' +
                        '</a>'
                }*/
            ],
            columns: [
                {
                    width: '60px',
                    template:   '<button class="btn btn-sm btn-primary" ng-click="adicionar(dataItem.id)"><i class="fa fa-pencil"></i></button>' +
                                '<button class="btn btn-sm btn-danger" ng-click="excluir(dataItem.id)"><i class="fa fa-times"></i></button>' +
                                '&nbsp;' +
                                '# if (perfil === "M") { # <button class="btn btn-sm btn-primary" ng-click="alterarPerfil(dataItem.id, \'S\')" title="Tornar usuário síndico">' +
                                    '<i class="fa fa-square"></i>' +
                                '</button> # } #' +
                                '&nbsp;' +
                                '# if (perfil === "S") { # <button class="btn btn-sm btn-primary" ng-click="alterarPerfil(dataItem.id, \'M\')" title="Tornar usuário morador">' +
                                    '<i class="fa fa-check-square"></i>' +
                                '</button> # } #'
                },
                {field: 'nome', title: 'Nome', width: '250px', filterable: { extra: false }},
                {field: 'email', title: 'Email', width: '200px', filterable: {extra: false}},
                {field: 'bloco', title: 'Bloco', width: '90px', filterable: {extra: false}},
                {field: 'unidade', title: 'Unidade', width: '90px', filterable: {extra: false}},
                {field: 'perfilStr', title: 'Perfil', width: '90px', filterable: {extra: false}},
            ],
            height: 500,
            dataSource: {
                transport: {
                    read: function (options) {
                        UsuariosService.GetList({condominio_id: $scope.filtro.condominio})
                            .then(function (r) {
                                options.success(r);
                            });
                    }
                },
                schema: {
                    model: {
                        id: "id"
                    }
                },
                pageSize: 10
            },
            filterable: true,
            sortable: {
                mode: "multiple",
                allowUnsort: true,
                showIndexes: true
            },
            pageable: {
                input: false,
                numeric: false
            }
        };
    }

    function adicionar(id) {
        ModalService.showModal({
            templateUrl: "views/usuarios/adicionar.html",
            controller: "UsuariosAdicionarController",
            bodyClass: 'modal-primary',
            preClose: (modal) => { modal.element.modal('hide'); },
            inputs: {
                id: id,
                condominioId: $scope.filtro.condominio
            }
        }).then(function(modal) {
            modal.element.modal();
            modal.close.then(function() {
                let grid = $('#grid').data("kendoGrid");
                grid.dataSource.read();
            });
        });
    }

    function filtrar() {
        if(angular.isUndefined($scope.filtro.condominio) || $scope.filtro.condominio === '') {
            toaster.error('Usuários', 'Selecione um condomínio.');
            return false;
        }

        carregarGrid();
    }

    function excluir(id) {
        ModalService.showModal({
            templateUrl: "views/common/yesno.html",
            controller: "YesNoController",
            inputs: {
                config: {
                    msg: "Tem certeza que deseja excluir este usuário?"
                }
            }
        }).then(function(modal) {
            // The modal object has the element built, if this is a bootstrap modal
            // you can call 'modal' to show it, if it's a custom modal just show or hide
            // it as you need to.
            modal.element.modal();
            modal.close.then(function(result) {
                if(result) {
                    blockUI.start('Excluindo usuário...');
                    UsuariosService.Delete(id)
                        .then(function (r) {
                            if(!r.error) {
                                toaster.pop('success', "Usuários", "Usuário excluído com sucesso.");
                                blockUI.stop();
                                carregarGrid();
                            }
                        });
                }
            });
        });
    }

    function alterarPerfil(id, perfil) {
        blockUI.start('Convertendo usuário...');
        UsuariosService.AlterarPerfil(id, {perfil: perfil})
            .then(function (r) {
                if(!r.error) {
                    toaster.pop('success', "Usuários", "Usuário convertido para síndico com sucesso.");
                    blockUI.stop();
                    carregarGrid();
                }
            });
    }
}