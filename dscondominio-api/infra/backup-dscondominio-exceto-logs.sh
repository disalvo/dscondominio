#!/bin/bash

MyUSER="disalvoi_dscondominio"  # DB_USERNAME
MyPASS="CHANGE_ME" # DB_PASSWORD
MyHOST="31.170.162.24"  # DB_HOSTNAME

# Linux bin paths, change this if it can not be autodetected via which command
MYSQL="$(which mysql)"
MYSQLDUMP="$(which mysqldump)"
CHOWN="$(which chown)"
CHMOD="$(which chmod)"
GZIP="$(which gzip)"

# Backup Dest directory, change this if you have someother location
DEST="/home/opc/backup-db"

# Main directory where backup will be stored
MBD="$DEST/mysql"

# Get hostname
HOST="$(hostname)"

# Get data in dd-mm-yyyy format
NOW="$(date +"%d-%m-%Y")"

# How many days old files must be to be removed
DAYS=1

[ ! -d $MBD ] && mkdir -p $MBD || :

# Only root can access it!
$CHOWN 0.0 -R $DEST
$CHMOD 0600 $DEST

# Database to backup
DB="disalvoi_dscondominio"


FILE="$MBD/$DB.$HOST.$NOW.gz"
# do all inone job in pipe,
# connect to mysql using mysqldump for select mysql database
# and pipe it out to gz file in backup dir :)
$MYSQLDUMP -u $MyUSER -h $MyHOST -p$MyPASS $DB --ignore-table=$DB.email_log --ignore-table=$DB.fila_emails --column-statistics=0 | $GZIP -9 > $FILE

# Remove old files
# find $MDB -mtime +$DAYS -exec rm -f {} \;