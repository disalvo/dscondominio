angular.module('app')
    .controller('ResultadosEnqueteController', ResultadosEnqueteController);

ResultadosEnqueteController.$injector = ['$scope', 'resultados', 'close', 'enquete'];

function ResultadosEnqueteController($scope, resultados, close, enquete) {

    $scope.fechar = fechar;

    $scope.tituloModal = 'Resultados da Enquete';
    $scope.enquete = enquete;
    $scope.resultados = resultados;

    function fechar() {
        $('.modal').modal('hide');
        close(null, 500);
    }

}