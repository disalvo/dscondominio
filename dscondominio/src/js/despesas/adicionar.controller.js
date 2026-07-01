angular.module('app')
    .controller('DespesasAdicionarController', DespesasAdicionarController);

DespesasAdicionarController.$injector = ['$state','$scope', '$cookies', 'toaster', '$timeout', 'blockUI', 'CondominiosService', 'UsuariosService', 'CategoriasService', 'DespesasService', 'close'];

function DespesasAdicionarController($state, $scope, id, $cookies, toaster, $timeout, blockUI, CondominiosService, UsuariosService, CategoriasService, DespesasService, close) {

    $scope.salvar = salvar;
    $scope.alterarRepeticao = alterarRepeticao;
    $scope.calcularTotalMensal = calcularTotalMensal;
    $scope.calcularTotalAvancado = calcularTotalAvancado;
    $scope.calcularQtde = calcularQtde;
    $scope.calcularTotal = calcularTotal;
    $scope.adicionarCategoria = adicionarCategoria;

    $scope.tituloCard = $state.current.ncyBreadcrumbLabel;
    $scope.modalTitle = "Cadastrar Despesa";
    $scope.enviando = false;
    $scope.condominioId = angular.isDefined($cookies.get('condominio')) ? $cookies.get('condominio') : null;
    $scope.condominios = [];
    $scope.despesa = {
        data: moment().format('DD/MM/YYYY')
    };
    $scope.valorCategoria = null;

    let toasterTitle = 'Despesa';

    init();

    function init() {
        // verificando se é uma edição
        if(angular.isDefined(id)) {
            $scope.modalTitle = "Editar Despesa";

            blockUI.start('Carregando despesa...');
            DespesasService.Get(id)
                .then(function (r) {
                    $scope.despesa = r.despesa;
                    blockUI.stop();
                });
        }

        $scope.dataOpt = {
            format: 'dd/MM/yyyy'
        };

        $scope.condominioOpt = {
            placeholder: "Selecione uma condomínio",
            dataTextField: "nome",
            dataValueField: "id",
            ignoreCase: true,
            filter: "contains",
            suggest: true,
            autoBind: true,
            clearButton: false,
            dataSource: {
                serverFiltering: false,
                transport: {
                    read: function (options) {
                        UsuariosService.GetCondominiosUsuario({usuario: $cookies.get('id')}).then(
                            function (r) {
                                options.success(r.condominios);

                                $timeout(function() {
                                    let combobox = angular.element("#condominios").data("kendoComboBox");
                                    combobox.focus();
                                }, 0);
                            }
                        );
                    }
                }
            }
        };

        $timeout(function () {
            $scope.categoriaOpt = {
                placeholder: "Selecione uma categoria",
                dataTextField: "nome",
                dataValueField: "id",
                filter: "contains",
                autoBind: true,
                minLength: 1,
                clearButton: false,
                noDataTemplate: $("#noDataTemplate").html(),
                dataSource: {
                    serverFiltering: true,
                    transport: {
                        read: function (options) {
                            let filtro = (angular.isDefined(options.data.filter) && angular.isDefined(options.data.filter.filters) && angular.isDefined(options.data.filter.filters[0]))
                                ? options.data.filter.filters[0].value
                                : '*';

                            let params = {
                                nome: filtro
                            };

                            CategoriasService.Typeahead(params).then(function(data) {
                                let dados = data || [];
                                options.success(dados);
                            });
                        }
                    }
                },
                select: onSelectCategoria
            };
        }, 0);
    }

    function salvar(continuar) {
        $scope.enviando = true;
        blockUI.start('Cadastrando despesa...');

        let promise = {};
        let msgSucesso = '';
        let msgErro = '';

        if(angular.isDefined(id)) {
            promise = DespesasService.Update(id, $scope.despesa);
            msgSucesso = "Despesa editada com sucesso.";
            msgErro = "Falha ao editar despesa, tente novamente.";
        } else {
            promise = DespesasService.Post($scope.despesa);
            msgSucesso = "Despesa(s) cadastrada(s) com sucesso.";
            msgErro = "Falha ao cadastrar despesa, tente novamente.";
        }

        promise.then(
            function (r) {
                $scope.despesa = {};
                $timeout(function () {
                    blockUI.stop();
                    $scope.enviando = false;
                    toaster.pop('success', toasterTitle, msgSucesso);
                    fechar(continuar);
                }, 0);
            },
            function (r) {
                $scope.despesa = {};
                $timeout(function () {
                    blockUI.stop();
                    $scope.enviando = false;
                    toaster.pop('error', toasterTitle, msgErro);
                }, 0);
            },
        );
    }

    function fechar(continuar) {
        $('.modal').modal('hide');
        close(continuar, 500);
    }

    function alterarRepeticao() {
        // limpar campos ao selecionar outro tipo de repetição
        switch($scope.despesa.repetir_transacao) {
            case 'avancado':
                limparCamposRepeticaoAvancado();
                break;

            case 'mensal':
                limparCamposRepeticaoMensal();
                break;

            default:
                limparCamposRepeticaoAvancado();
                limparCamposRepeticaoMensal();
                break;
        }
    }

    function limparCamposRepeticaoAvancado() {
        if(angular.isDefined($scope.despesa.avancado)) {
            $scope.despesa.avancado.repetir_cada = '';
            $scope.despesa.avancado.periodo = '';
            $scope.despesa.avancado.numero_ocorrencias = '';
        }

    }

    function limparCamposRepeticaoMensal() {
        if(angular.isDefined($scope.despesa.mensal)) {
            $scope.despesa.mensal.iniciar = '';
            $scope.despesa.mensal.de = '';
        }
    }

    function calcularQtde() {
        if ($scope.valorCategoria === null)
            return false;

        $scope.despesa.total = $scope.valorCategoria * $scope.despesa.qtde;
    }

    function calcularTotal() {
        if($scope.despesa.repetir_transacao === 'avancado') {
            calcularTotalAvancado();
        } else {
            calcularTotalMensal();
        }
    }

    function calcularTotalMensal() {
        let total = 0;

        if(
            angular.isDefined($scope.despesa.total)
            && angular.isDefined($scope.despesa.mensal)
            && angular.isDefined($scope.despesa.mensal.de)
            && angular.isDefined($scope.despesa.mensal.iniciar)
            && $scope.despesa.total !== ''
            && $scope.despesa.mensal.de !== ''
            && $scope.despesa.mensal.iniciar !== ''
        ) {
            total = $scope.despesa.total * (($scope.despesa.mensal.de - $scope.despesa.mensal.iniciar)+1);
        }

        if(total > 0)
            $scope.despesa.mensal.total = total;
    }

    function calcularTotalAvancado() {
        let total = 0;

        if(
            angular.isDefined($scope.despesa.total)
            && angular.isDefined($scope.despesa.avancado)
            && angular.isDefined($scope.despesa.avancado.numero_ocorrencias)
            && $scope.despesa.total !== ''
            && $scope.despesa.avancado.numero_ocorrencias !== ''
        ) {
            total = $scope.despesa.total * $scope.despesa.avancado.numero_ocorrencias;
        }

        if(total > 0)
            $scope.despesa.avancado.total = total;
    }

    function adicionarCategoria(idElem, categoria) {
        blockUI.start('Cadastrando categoria...');
        CategoriasService.Post({nome: categoria}).then(
            function (r) {
                toaster.pop('success', toasterTitle, 'Categoria cadastrada com sucesso.');

                let comboBox = $(`#${idElem}`).data("kendoComboBox");
                comboBox.dataSource.read();

                $scope.despesa.categoria_id = r.id;
                comboBox.value(r.id);

                blockUI.stop();
            },
            function (r) {
                toaster.pop('error', toasterTitle, 'Erro ao cadastrar categoria, tente novamente.')
            }
        );
    }

    function onSelectCategoria(item) {
        $scope.valorCategoria = item.dataItem.valor;
    }
}