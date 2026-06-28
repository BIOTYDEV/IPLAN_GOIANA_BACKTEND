-- AlterTable
ALTER TABLE "acoes" ADD COLUMN     "acao_pai_id" INTEGER;

-- AddForeignKey
ALTER TABLE "acoes" ADD CONSTRAINT "acoes_acao_pai_id_fkey" FOREIGN KEY ("acao_pai_id") REFERENCES "acoes"("id") ON DELETE CASCADE ON UPDATE CASCADE;
