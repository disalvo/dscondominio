<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        DB::statement("CREATE OR REPLACE VIEW `v_condominio_usuario_logado` AS select `c`.`id` AS `condominio_id`,`u`.`id` AS `usuario_id`,`c`.`empresa_id` AS `empresa_id`,`u`.`api_token` AS `api_token` from ((`dscondominio_local`.`usuarios` `u` join `dscondominio_local`.`empresas_usuarios` `eu` on((`eu`.`usuario_id` = `u`.`id`))) join `dscondominio_local`.`condominios` `c` on((`c`.`empresa_id` = `eu`.`empresa_id`))) where (`c`.`deleted_at` is null)");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::statement("DROP VIEW IF EXISTS `v_condominio_usuario_logado`");
    }
};
