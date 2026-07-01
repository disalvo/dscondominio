angular
    .module('app')
    .service('RelatoriosService', RelatoriosService);

    RelatoriosService.$injector = ['$http', '$q', '$cookies', 'config', 'BaseService'];

    function RelatoriosService($http, $q, $cookies, config, BaseService) {
        return {
            Reservas: Reservas,
            ReservasCalendario: ReservasCalendario,
            Despesas: Despesas,
        };

        function Reservas(Obj) {
            let URL = `${config.apiURL}/relatorios/reservas`;
            let deferred = $q.defer();
            return $http({
                url: URL,
                method: 'GET',
                params: Obj
            }).then(function (response) {
                return BaseService.response(response);
            }, function (response) {
                return BaseService.response(response);
            });
        }

        function ReservasCalendario(Obj) {
            let URL = `${config.apiURL}/relatorios/reservasCalendario`;
            return $http({
                url: URL,
                method: 'GET',
                params: Obj
            }).then(function (response) {
                return BaseService.response(response);
            }, function (response) {
                return BaseService.response(response);
            });
        }

        function Despesas(Obj) {
            let URL = `${config.apiURL}/relatorios/despesas`;
            let deferred = $q.defer();
            return $http({
                url: URL,
                method: 'GET',
                params: Obj,
                responseType: 'arraybuffer',
            }).then(function (response) {
                return BaseService.response(response);
            }, function (response) {
                return BaseService.response(response);
            });
        }
    }
