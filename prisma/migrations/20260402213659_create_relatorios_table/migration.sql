-- CreateTable
CREATE TABLE "relatorios" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "formato" TEXT NOT NULL,
    "tamanho" TEXT NOT NULL,
    "dataGeracao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "geradoPorId" INTEGER NOT NULL,

    CONSTRAINT "relatorios_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "relatorios" ADD CONSTRAINT "relatorios_geradoPorId_fkey" FOREIGN KEY ("geradoPorId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
