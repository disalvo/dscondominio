angular.module('app')
    .controller('ShowImageController', ShowImageController);

ShowImageController.$injector = ['$scope', 'close', 'image'];

function ShowImageController($scope, close, image) {
    $scope.image = image;

    $scope.close = function(result) {
        close(result, 500);
    }

}