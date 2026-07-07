angular.module('app')
    .controller('YesNoController', YesNoController);

YesNoController.$injector = ['$scope', 'close', 'config'];

function YesNoController($scope, close, config) {
    $scope.config = config;

    $scope.close = function(result) {
        close(result, 500); // close, but give 500ms for bootstrap to animate
    };

}