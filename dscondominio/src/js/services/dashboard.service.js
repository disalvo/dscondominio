angular
    .module('app')
    .service('DashboardService', DashboardService);

    DashboardService.$injector = ['$http', '$q', '$cookies', 'config', 'BaseService'];

    function DashboardService($http, $q, $cookies, config, BaseService) {
        return {
            RelatorioMensalDespesas,
            ReservasMorador,
            BoletosMorador,
            EnquetesMorador,
            Zelador,
        };

        function RelatorioMensalDespesas(Obj) {
            let URL = `${config.apiURL}/dashboard/relatorioMensalDespesas`;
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

        function RelatorioMensalDespesasMorador(Obj) {
            let URL = `${config.apiURL}/dashboard/relatorioMensalDespesasMorador`;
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

        function ReservasMorador(Obj) {
            let URL = `${config.apiURL}/dashboard/reservasMorador`;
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

        function BoletosMorador(Obj) {
            let URL = `${config.apiURL}/dashboard/boletosMorador`;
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

        function EnquetesMorador(Obj) {
            let URL = `${config.apiURL}/dashboard/enquetesMorador`;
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

        function Zelador(Obj) {
            let URL = `${config.apiURL}/dashboard/zelador`;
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
    }