angular
    .module('app')
    .factory('ModalService', ['$uibModal', function($uibModal) {
        return {
            open: function(templateLink, windowAnimation, size) {
                let modalObj = $uibModal.open({
                    templateUrl: templateLink,
                    backdrop: 'static',
                    windowClass: windowAnimation,
                    windowTopClass: windowAnimation,
                    controller: function($scope) {},
                    size: angular.isDefined(size) ? size : 'md',
                    keyboard: true,
                    resolve: {
                        someData: function () {
                            return 'Return some Data';
                        }
                    }
                });



            }
        };
    }]);