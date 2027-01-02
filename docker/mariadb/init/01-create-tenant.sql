CREATE DATABASE IF NOT EXISTS `keyhpsaf_getdata_1`
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

GRANT ALL PRIVILEGES ON `keyhpsaf_getdata_1`.*
    TO 'keyhpsafe'@'%';

GRANT CREATE ON *.* TO 'keyhpsafe'@'%';