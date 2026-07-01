angular.module('app')
    .controller('DespesasController', CategoriasController);

CategoriasController.$injector = ['$state','$scope', '$cookies', 'config', 'toaster', '$rootScope', 'ModalService', '$timeout', 'CategoriasService', 'blockUI'];

function CategoriasController($state, $scope, $cookies, config, toaster, $rootScope, ModalService, $timeout, CategoriasService, blockUI) {

    $scope.excluir          = excluir;
    $scope.excluirEmMassa   = excluirEmMassa;
    $scope.adicionar        = adicionar;
    $scope.editar           = editar;

    $scope.tituloCard = $state.current.ncyBreadcrumbLabel;
    $scope.categorias = [];

    initGrid();

    function onClickAll(e) {
        let grid = $("#grid").data("kendoGrid");

        oldPageSize = grid.dataSource.pageSize();
        grid.dataSource.pageSize(grid.dataSource.data().length);

        if (grid.dataSource.data().length === grid.select().length) {
            grid.clearSelection();
        } else {
            grid.select("tr");
        }

        grid.dataSource.pageSize(oldPageSize);
    }

    function initGrid() {
        $scope.mainGridOptions = {
            excel: {
                allPages: true
            },
            toolbar: [
                {
                    name: 'adicionar',
                    template: '<a class="btn btn-primary" ng-click="adicionar()" style="color: white;">' +
                    '<i class="fa fa-plus"></i> Adicionar' +
                    '</a>'
                },
                {
                    name: 'excluir',
                    template: '&nbsp; <a class="btn btn-danger" ng-click="excluirEmMassa()" style="color: white;">' +
                    '<i class="fa fa-times"></i> Excluir' +
                    '</a>'
                }
            ],
            dataSource: {
                transport: {
                    read: function (options) {
                        CategoriasService.GetList()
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
                            nome: { type: "string" },
                            valor: { type: "number" },
                        }
                    }
                },
                pageSize: 10
            },
            sortable: true,
            pageable: true,
            filterable: {
                extra: false
            },
            persistSelection: true,
            columns: [
                {
                    field: 'checkbox',
                    menu: false,
                    selectable: true,
                    filterable: false,
                    sortable: false,
                    width: 40
                },
                {
                    field: "nome",
                    title: "Categoria",
                },
                {
                    field: "valor",
                    title: "Valor",
                    width: 150,
                    template: "# if (valor != null) { # <span> #=kendo.toString(valor, 'c2')# </span> # } #",
                },
                {
                    title: '',
                    width: 100,
                    template:   '<button class="btn btn-sm btn-primary" ng-click="editar(dataItem.id)">' +
                                '     <i class="fa fa-pencil"></i>' +
                                '</button> &nbsp;' +
                                '<button class="btn btn-sm btn-danger" ng-click="excluir(dataItem.id)">' +
                                '     <i class="fa fa-times"></i>' +
                                '</button>'
                }
            ]
        };

        $timeout(function () {
            let grid = $("#grid").data("kendoGrid");
            grid.thead.off("click", ".k-checkbox");
            grid.thead.on("click", ".k-checkbox", onClickAll);
        }, 100);
    }

    function adicionar(id) {
        ModalService.showModal({
            templateUrl: "views/categorias/adicionar.html",
            controller: "CategoriasAdicionarController",
            bodyClass: 'modal-primary',
            preClose: (modal) => { modal.element.modal('hide'); },
            inputs: {
                id: id
            }
        }).then(function(modal) {
            modal.element.modal();
            modal.close.then(function() {
                atualizarGrid();
            });
        });
    }

    function editar(id) {
        adicionar(id);
    }

    function excluir(id) {
        if(confirm('Tem certeza que deseja excluir esta categoria?')) {
            CategoriasService.Delete(id)
                .then(function (r) {
                    if(!r.error) {
                        toaster.pop('success', "Categorias", "Categoria excluída com sucesso.");
                        atualizarGrid();
                    }
                });
        }

        return false;
    }

    function excluirEmMassa() {
        if(confirm('Tem certeza que deseja excluir as categorias selecionadas?')) {
            let grid = $('#grid').data('kendoGrid');
            let ids = grid.selectedKeyNames();

            if(ids.length === 0) {
                toaster.pop('error', "Categorias", "Selecione ao menos uma categoria para excluir.");
                return false;
            }

            let params = {
                'categorias': ids
            };

            CategoriasService.DeleteEmMassa(params)
                .then(function (r) {
                    if(!r.error) {
                        toaster.pop('success', "Categorias", "Despesa excluída com sucesso.");

                        atualizarGrid();
                    }
                });
        }
        return false;
    }

    function atualizarGrid() {
        let grid = $('#grid').data("kendoGrid");
        grid.dataSource.read();
    }
}