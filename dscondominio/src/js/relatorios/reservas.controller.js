angular.module('app')
    .controller('RelatorioReservasController', RelatorioReservasController);

RelatorioReservasController.$injector = ['$state','$scope', 'RelatoriosService', 'UsuariosService', '$cookies', 'config', 'blockUI'];

function RelatorioReservasController($state, $scope, RelatoriosService, UsuariosService, $cookies, blockUI) {

    $scope.tituloCard = $state.current.ncyBreadcrumbLabel;
    $scope.condominioId = angular.isDefined($cookies.get('condominio')) ? $cookies.get('condominio') : null;
    $scope.calendarioOpt = {
        start: "year",
        depth: "year",
        format: 'MMMM yyyy'
    };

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

        RelatoriosService.Reservas(params).then(
            function (r) {
                let download = $("<a>")
                    .attr("href", r.arquivo)
                    .attr("download", "RelatorioReservas.xlsx");
                $('body').append(download);
                download[0].click();
                download.remove();

                blockUI.stop();
            }
        );
    }
}