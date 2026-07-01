angular.module('app')
    .controller('DespesasController', DespesasController);

DespesasController.$injector = ['$state','$scope', 'DespesasService', '$cookies', 'config', 'toaster', '$rootScope', 'ModalService', '$timeout', 'CondominiosService', 'blockUI'];

function DespesasController($state, $scope, DespesasService, $cookies, config, toaster, $rootScope, ModalService, $timeout, CondominiosService, CategoriasService, blockUI) {

    $scope.excluir          = excluir;
    $scope.excluirEmMassa   = excluirEmMassa;
    $scope.adicionar        = adicionar;
    $scope.editar           = editar;
    $scope.exportar         = exportar;

    $scope.tituloCard = $state.current.ncyBreadcrumbLabel;
    $scope.condominios = [];

    initGridDespesas();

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

    function initGridDespesas() {
        let permissao = $rootScope.possuiPermissao(['S', 'A']);

        $scope.mainGridOptions = {
            excel: {
                allPages: true
            },
            toolbar: [
                {
                    name: 'adicionar',
                    template: '<a class="btn btn-primary btn-adicionar" ng-click="adicionar()" style="color: white;" ng-show="'+permissao+'">' +
                    '<i class="fa fa-plus"></i> Adicionar' +
                    '</a>'
                },
                {
                    name: 'excluir',
                    template: '&nbsp; <a class="btn btn-danger" ng-click="excluirEmMassa()" style="color: white;" ng-show="'+permissao+'">' +
                    '<i class="fa fa-times"></i> Excluir' +
                    '</a>'
                }
            ],
            dataSource: {
                transport: {
                    read: function (options) {
                        DespesasService.GetList()
                            .then(function (r) {
                                options.success(r.result);
                            });
                    }
                },
                schema: {
                    model: {
                        id: "id",
                        fields: {
                            id: { type: "number" },
                            data_despesa: { type: "date" },
                            total: { type: "number" }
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
            persistSelection: true,
            columns: [
                {
                    field: 'checkbox',
                    menu: false,
                    selectable: true,
                    filterable: false,
                    sortable: false,
                    width: 40,
                    hidden: !permissao
                },
                {
                    field: "data_despesa",
                    type: "date",
                    title: "Data",
                    format: "{0: dd/MM/yyyy}",
                    filterable: {
                        extra: true,
                        operators: {
                            date: {
                                lt: "É anterior a",
                                lte: "É anterior ou igual a",
                                gt: "É posterior a",
                                gte: "É posterior ou igual a"
                            }
                        },
                        cell: {
                            template: function (args) {
                                args.element.kendoDatePicker();
                            }
                        }
                    }
                },
                {
                    field: "descricao",
                    title: "Descrição",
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
                    field: "categoria",
                    title: "Categoria",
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
                },
                {
                    field: "qtde",
                    title: "Qtde",
                    filterable: false
                },
                {
                    field: "total",
                    title: "Total",
                    type: "float",
                    template: "#= kendo.toString(total, 'c2') #",
                    filterable: false
                },
                {
                    field: "condominio",
                    title: "Condomínio",
                    filterable: {
                        ui: filterCondominio
                    }
                },
                {
                    title: '',
                    width: 100,
                    hidden: !permissao,
                    template:   '<button class="btn btn-sm btn-primary" ng-click="editar(dataItem.id)">' +
                                '     <i class="fa fa-pencil"></i>' +
                                '</button> &nbsp;' +
                                '<button class="btn btn-sm btn-danger" ng-click="excluir(dataItem.id)">' +
                                '     <i class="fa fa-times"></i>' +
                                '</button>'
                }
            ],
            filterMenuInit: function (e) {
                $($('.k-filter-menu .k-filter-and').get(0)).hide();
            }
        };

        $timeout(function () {
            let grid = $("#grid").data("kendoGrid");
            grid.thead.off("click", ".k-checkbox");
            grid.thead.on("click", ".k-checkbox", onClickAll);
        }, 100);
    }

    function filterCondominio(element) {
        element.kendoDropDownList({
            optionLabel: "",
            dataTextField: "nome",
            dataValueField: "nome",
            dataSource: {
                transport: {
                    read: function (options) {
                        CondominiosService.GetList().then(
                            function (r) {
                                options.success(r.result);
                            }
                        );
                    }
                }
            }
        });
    }

    function adicionar(id) {
        ModalService.showModal({
            templateUrl: "views/despesas/adicionar.html",
            controller: "DespesasAdicionarController",
            bodyClass: 'modal-primary',
            preClose: (modal) => { modal.element.modal('hide'); },
            inputs: {
                id: id
            }
        }).then(function(modal) {
            modal.element.modal();
            modal.close.then(function(continuar) {
                if (continuar === true)
                    adicionar();

                let grid = $('#grid').data("kendoGrid");
                grid.dataSource.read();
            });
        });
    }

    function exportar() {
        //jQuery('#grid').data('kendoGrid').saveAsExcel();
        let filtros = jQuery('#grid').data('kendoGrid').dataSource.filter();

        if(angular.isUndefined(filtros)) {
            toaster.pop('error', 'Despesas', 'Filtre as despesas utilizando pelo menos uma coluna para exportar listagem.');
            return false;
        }

        blockUI.start('Exportando despesas...');

        DespesasService.Exportar(filtros.filters)
            .then(function (r) {
                blockUI.stop();

                let link = document.createElement('a');
                link.href = config.apiArquivos + r.arquivo.replace('arquivos/', '');
                link.target = '_blank';
                document.body.appendChild(link);
                link.click();
            });
    }

    function editar(id) {
        adicionar(id);
    }

    function excluir(id) {
        if(confirm('Tem certeza que deseja excluir esta despesa?')) {
            DespesasService.Delete(id)
                .then(function (r) {
                    if(!r.error) {
                        toaster.pop('success', "Despesa", "Despesa excluída com sucesso.");

                        let grid = $('#grid').data("kendoGrid");
                        grid.dataSource.read();
                    }
                });
        }

        return false;
    }

    function excluirEmMassa() {
        if(confirm('Tem certeza que deseja excluir as despesas selecionadas?')) {
            let grid = $('#grid').data('kendoGrid');
            let ids = grid.selectedKeyNames();

            if(ids.length === 0) {
                toaster.pop('error', "Despesa", "Selecione ao menos uma despesa para excluir.");
                return false;
            }

            let params = {
                'despesas': ids
            };

            DespesasService.DeleteEmMassa(params)
                .then(function (r) {
                    if(!r.error) {
                        toaster.pop('success', "Despesa", "Despesa excluída com sucesso.");

                        let grid = $('#grid').data("kendoGrid");
                        grid.dataSource.read();
                    }
                });
        }

        return false;
    }
}