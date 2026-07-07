angular.module('app')
    .controller('RelatorioDespesasController', RelatorioDespesasController);

RelatorioDespesasController.$injector = ['$state','$scope', 'RelatoriosService', 'UsuariosService', '$cookies', 'config', 'blockUI', '$timeout'];

function RelatorioDespesasController($state, $scope, RelatoriosService, UsuariosService, $cookies, blockUI, $timeout) {

    $scope.tituloCard = $state.current.ncyBreadcrumbLabel;
    $scope.condominioId = angular.isDefined($cookies.get('condominio')) ? $cookies.get('condominio') : null;
    $scope.calendarioOpt = {
        start: "year",
        depth: "year",
        format: 'MMMM yyyy'
    };
    $scope.relatorio = {};

    $scope.gerar = gerar;

    init();

    function init() {
        // carregando a lista de condominios que o usuário tem permissão
        if($scope.condominioId === null) {
            UsuariosService.GetCondominiosUsuario({usuario: $cookies.get('id')}).then(
                function (r) {
                    $scope.condominios = r.condominios;
                }
            );
        }
    }

    function gerar() {
        blockUI.start('Gerando relatório...');

        let params = {
            data: moment($scope.data).format('MM/YYYY'),
            condominio_id: $scope.condominioId
        };

        RelatoriosService.Despesas(params).then(
            function (r) {
                let a = document.createElement("a");
                let file = new Blob([r], {type: 'application/pdf'});
                a.href = window.URL.createObjectURL(file);
                a.download = 'relatorio_despesas_' + moment().format('DD/MM/YYYY');
                document.body.appendChild(a);
                a.click();

                blockUI.stop();
            }
        );
    }
}