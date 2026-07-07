<?php

use Illuminate\Database\Seeder;

class RolesSeeder extends Seeder
{
    /**
     * Run the database seeds.
     *
     * @return void
     */
    public function run()
    {
        $this->createRoles();
    }

    public function createRoles ()
    {
        $role = new \App\Role();
        $role->name         = 'admin';
        $role->display_name = 'Administrador';
        $role->description  = 'usuário administrador';
        $role->save();

        $role = new \App\Role();
        $role->name         = 'sindico';
        $role->display_name = 'Síndico';
        $role->description  = 'Usuário síndico';
        $role->save();

        $role = new \App\Role();
        $role->name         = 'morador';
        $role->display_name = 'Morador';
        $role->description  = 'Usuário morador';
        $role->save();

        $role = new \App\Role();
        $role->name         = 'integrador';
        $role->display_name = 'Integrador';
        $role->description  = 'Usuário integrador';
        $role->save();
    }
}
