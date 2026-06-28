/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { PrismaPg } from '@prisma/adapter-pg';
import * as bcrypt from 'bcrypt';
import dotenv from 'dotenv';
import { Pool } from 'pg';
import { PrismaClient, Role, StatusAcao } from '../src/generated/prisma/client';

dotenv.config();
const connectionString = `${process.env.DATABASE_URL}`;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  const quantidadeAcoes = await prisma.acao.count();

  if (quantidadeAcoes > 0) {
    console.log(
      '✅ O banco já possui dados. Pulando o Seed para evitar duplicação.',
    );
    return;
  }

  console.log('🌱 Iniciando seed do banco de dados...');

  // ========================================================
  // 1. CADASTRAR EIXOS E SECRETARIAS
  // ========================================================
  const estruturaOrganizacional = [
    {
      eixo: 'Desenvolvimento Social',
      secretarias: [
        { nome: 'Desenvolvimento Urbano e Obras', sigla: 'SEDUO' },
        { nome: 'Manutenção e Serviços Públicos', sigla: 'SEMSP' },
        { nome: 'Esportes', sigla: 'SEESP' },
        { nome: 'Criança e Juventude', sigla: 'SECJ' },
        { nome: 'Saúde', sigla: 'SESAU' },
        { nome: 'Assistência Social e Direitos Humanos', sigla: 'SEASDH' },
        { nome: 'Educação e Inovação Pedagógica', sigla: 'SEDUC' },
        { nome: 'Autarquia de Ensino Superior de Ensino', sigla: 'AMESG' },
        { nome: 'Mulher', sigla: 'SECMULHER' },
        { nome: 'Segurança Cidadã', sigla: 'SEGURANCA' },
        { nome: 'Trânsito e Transportes Urbanos', sigla: 'SSTT' },
        { nome: 'Habitação e Regularização Fundiária', sigla: 'SEHAB' },
      ],
    },
    {
      eixo: 'Desenvolvimento Econômico Sustentável',
      secretarias: [
        { nome: 'Turismo', sigla: 'TURISMO' },
        {
          nome: 'Cultura e Proteção ao Patrimônio Histórico-cultural',
          sigla: 'SETUR',
        },
        { nome: 'Agência de Desenvolvimento de Goiana', sigla: 'ADG' },
        { nome: 'Desenvolvimento Econômico e Tecnologia', sigla: 'SEDET' },
        {
          nome: 'Agricultura, Pecuária, Pesca e Proteção Animal',
          sigla: 'SEAGRI',
        },
        { nome: 'Agência de Meio Ambiente', sigla: 'AMAG' },
      ],
    },
    {
      eixo: 'Modernização Administrativa',
      secretarias: [
        {
          nome: 'Planejamento Estratégico, Orçamento e Gestão',
          sigla: 'SEPLAN',
        },
        { nome: 'Administração e Gestão da qualidade', sigla: 'SEAD' },
        { nome: 'Fazenda Municipal', sigla: 'SEFAZ' },
        { nome: 'Articulação Política', sigla: 'SEART' },
        { nome: 'Governo e participação social', sigla: 'SEGOV' },
        { nome: 'Licitações e Contratos públicos', sigla: 'SELC' },
        { nome: 'Ouvidoria', sigla: 'OGM' },
        { nome: 'Goiana Previ', sigla: 'IPSMG' },
        { nome: 'Controladoria', sigla: 'CCI' },
        { nome: 'Comunicação', sigla: 'SECOM' },
        { nome: 'Procuradoria', sigla: 'PGM' },
      ],
    },
  ];

  const eixosDb: Record<string, any> = {};
  const secretariasDb: Record<string, any> = {};

  for (const grupo of estruturaOrganizacional) {
    const eixoCriado = await prisma.eixo.upsert({
      where: { nome: grupo.eixo },
      update: {},
      create: {
        nome: grupo.eixo,
        descricao: `Eixo estratégico: ${grupo.eixo}`,
      },
    });
    eixosDb[grupo.eixo] = eixoCriado;

    for (const sec of grupo.secretarias) {
      const secretariaCriada = await prisma.secretaria.upsert({
        where: { nome: sec.nome },
        update: {},
        create: { nome: sec.nome, sigla: sec.sigla },
      });
      secretariasDb[sec.sigla] = secretariaCriada;
    }
  }

  // ========================================================
  // 2. CADASTRAR ODS
  // ========================================================
  const odsGlobais = [
    { codigo: 'ODS 1', nome: 'Erradicação da Pobreza' },
    { codigo: 'ODS 2', nome: 'Fome Zero e Agricultura Sustentável' },
    { codigo: 'ODS 3', nome: 'Saúde e Bem-Estar' },
    { codigo: 'ODS 4', nome: 'Educação de Qualidade' },
    { codigo: 'ODS 5', nome: 'Igualdade de Gênero' },
    { codigo: 'ODS 6', nome: 'Água Potável e Saneamento' },
    { codigo: 'ODS 7', nome: 'Energia Limpa e Acessível' },
    { codigo: 'ODS 8', nome: 'Trabalho Decente e Crescimento Econômico' },
    { codigo: 'ODS 9', nome: 'Indústria, Inovação e Infraestrutura' },
    { codigo: 'ODS 10', nome: 'Redução das Desigualdades' },
    { codigo: 'ODS 11', nome: 'Cidades e Comunidades Sustentáveis' },
    { codigo: 'ODS 12', nome: 'Consumo e Produção Responsáveis' },
    { codigo: 'ODS 13', nome: 'Ação Contra a Mudança Global do Clima' },
    { codigo: 'ODS 14', nome: 'Vida na Água' },
    { codigo: 'ODS 15', nome: 'Vida Terrestre' },
    { codigo: 'ODS 16', nome: 'Paz, Justiça e Instituições Eficazes' },
    { codigo: 'ODS 17', nome: 'Parcerias e Meios de Implementação' },
  ];

  const odsDb: Record<string, any> = {};
  for (const ods of odsGlobais) {
    const o = await prisma.oDS.upsert({
      where: { codigo: ods.codigo },
      update: {},
      create: ods,
    });
    odsDb[ods.codigo] = o;
  }

  // ========================================================
  // 3. CADASTRAR USUÁRIOS
  // ========================================================
  const senhaHash = await bcrypt.hash('123456', 10);

  const admin = await prisma.usuario.upsert({
    where: { email: 'admin@goiana.gov.br' },
    update: {},
    create: {
      nome: 'Administrador do Sistema',
      email: 'admin@goiana.gov.br',
      senhaHash,
      role: Role.ADMIN,
    },
  });

  const planej = await prisma.usuario.upsert({
    where: { email: 'planejamento@goiana.gov.br' },
    update: {},
    create: {
      nome: 'Planejamento',
      email: 'planejamento@goiana.gov.br',
      senhaHash,
      role: Role.PLANEJAMENTO,
    },
  });

  const prefeito = await prisma.usuario.upsert({
    where: { email: 'prefeito@goiana.gov.br' },
    update: {},
    create: {
      nome: 'Prefeito',
      email: 'prefeito@goiana.gov.br',
      senhaHash,
      role: Role.PREFEITO,
    },
  });

  const secObras = await prisma.usuario.upsert({
    where: { email: 'joao.obras@goiana.gov.br' },
    update: {},
    create: {
      nome: 'João das Obras',
      email: 'joao.obras@goiana.gov.br',
      senhaHash,
      role: Role.SECRETARIO,
      secretariaId: secretariasDb['SEDUO'].id,
    },
  });

  const secSaude = await prisma.usuario.upsert({
    where: { email: 'maria.saude@goiana.gov.br' },
    update: {},
    create: {
      nome: 'Maria da Saúde',
      email: 'maria.saude@goiana.gov.br',
      senhaHash,
      role: Role.SECRETARIO,
      secretariaId: secretariasDb['SESAU'].id,
    },
  });

  const secEduc = await prisma.usuario.upsert({
    where: { email: 'carlos.educa@goiana.gov.br' },
    update: {},
    create: {
      nome: 'Carlos Educação',
      email: 'carlos.educa@goiana.gov.br',
      senhaHash,
      role: Role.SECRETARIO,
      secretariaId: secretariasDb['SEDUC'].id,
    },
  });

  const secSemPasta = await prisma.usuario.upsert({
    where: { email: 'pedro.sempasta@goiana.gov.br' },
    update: {},
    create: {
      nome: 'Pedro Sem Pasta',
      email: 'pedro.sempasta@goiana.gov.br',
      senhaHash,
      role: Role.SECRETARIO,
      secretariaId: null,
    },
  });

  // ========================================================
  // 4. CADASTRAR OBRAS E ETAPAS
  // ========================================================
  const obra1 = await prisma.acao.create({
    data: {
      titulo: 'Pavimentação da Avenida Principal',
      descricao: 'Asfalto e saneamento da via principal da cidade.',
      status: StatusAcao.EM_ANDAMENTO,
      prazo: new Date('2026-12-31'),
      progresso: 50,
      metaQuantitativa: '5km de asfalto',
      indicador: 'Quilômetros pavimentados',
      secretariaId: secretariasDb['SEDUO'].id,
      eixoId: eixosDb['Desenvolvimento Social'].id,
      odsId: odsDb['ODS 9'].id,
      responsavelId: secObras.id,
    },
  });

  await prisma.acao.createMany({
    data: [
      {
        titulo: 'Topografia e Nivelamento',
        descricao: 'Estudo do solo',
        status: StatusAcao.CONCLUIDA,
        prazo: new Date('2026-03-01'),
        progresso: 100,
        metaQuantitativa: '100%',
        indicador: 'Conclusão',
        secretariaId: secretariasDb['SEDUO'].id,
        eixoId: eixosDb['Desenvolvimento Social'].id,
        odsId: odsDb['ODS 9'].id,
        responsavelId: secObras.id,
        acaoPaiId: obra1.id,
      },
      {
        titulo: 'Abertura de Valas',
        descricao: 'Preparação para drenagem',
        status: StatusAcao.EM_ANDAMENTO,
        prazo: new Date('2026-06-01'),
        progresso: 50,
        metaQuantitativa: '100%',
        indicador: 'Conclusão',
        secretariaId: secretariasDb['SEDUO'].id,
        eixoId: eixosDb['Desenvolvimento Social'].id,
        odsId: odsDb['ODS 9'].id,
        responsavelId: secObras.id,
        acaoPaiId: obra1.id,
      },
    ],
  });

  const obra2 = await prisma.acao.create({
    data: {
      titulo: 'Construção da Nova UPA',
      descricao: 'Unidade de Pronto Atendimento 24h na Zona Norte.',
      status: StatusAcao.EM_ANDAMENTO,
      prazo: new Date('2026-11-15'),
      progresso: 75,
      metaQuantitativa: '1 Unidade',
      indicador: 'Prédio entregue',
      secretariaId: secretariasDb['SESAU'].id,
      eixoId: eixosDb['Desenvolvimento Social'].id,
      odsId: odsDb['ODS 3'].id,
      responsavelId: secSaude.id,
    },
  });

  await prisma.acao.createMany({
    data: [
      {
        titulo: 'Fundação do Prédio',
        descricao: 'Estrutura base',
        status: StatusAcao.CONCLUIDA,
        prazo: new Date('2026-01-15'),
        progresso: 100,
        metaQuantitativa: '100%',
        indicador: 'Conclusão',
        secretariaId: secretariasDb['SESAU'].id,
        eixoId: eixosDb['Desenvolvimento Social'].id,
        odsId: odsDb['ODS 3'].id,
        responsavelId: secSaude.id,
        acaoPaiId: obra2.id,
      },
      {
        titulo: 'Alvenaria e Telhado',
        descricao: 'Paredes e cobertura',
        status: StatusAcao.EM_ANDAMENTO,
        prazo: new Date('2026-05-30'),
        progresso: 50,
        metaQuantitativa: '100%',
        indicador: 'Conclusão',
        secretariaId: secretariasDb['SESAU'].id,
        eixoId: eixosDb['Desenvolvimento Social'].id,
        odsId: odsDb['ODS 3'].id,
        responsavelId: secSaude.id,
        acaoPaiId: obra2.id,
      },
    ],
  });

  const obra3 = await prisma.acao.create({
    data: {
      titulo: 'Reforma da Praça Central',
      descricao: 'Revitalização do espaço público com nova iluminação.',
      status: StatusAcao.NAO_INICIADA,
      prazo: new Date('2027-02-10'),
      progresso: 0,
      metaQuantitativa: '1 Praça',
      indicador: 'Reforma concluída',
      secretariaId: secretariasDb['SEDUO'].id,
      eixoId: eixosDb['Desenvolvimento Social'].id,
      odsId: odsDb['ODS 11'].id,
      responsavelId: secObras.id,
    },
  });

  await prisma.acao.create({
    data: {
      titulo: 'Implementação de Tablets nas Escolas',
      descricao: 'Compra e distribuição de equipamentos para alunos.',
      status: StatusAcao.NAO_INICIADA,
      prazo: new Date('2027-01-30'),
      progresso: 0,
      metaQuantitativa: '5.000 Tablets',
      indicador: 'Unidades entregues',
      secretariaId: secretariasDb['SEDUC'].id,
      eixoId: eixosDb['Desenvolvimento Social'].id,
      odsId: odsDb['ODS 4'].id,
      responsavelId: secEduc.id,
    },
  });

  // 🔴 NOVO: Ação do Secretário Sem Pasta (Ele pegou a Secretaria Emprestada)
  await prisma.acao.create({
    data: {
      titulo: 'Ação Experimental do Pedro',
      descricao: 'Criado para testar permissão de secretário sem pasta.',
      status: StatusAcao.NAO_INICIADA,
      prazo: new Date('2026-10-10'),
      progresso: 0,
      metaQuantitativa: '1 Teste',
      indicador: 'Testado',
      secretariaId: secretariasDb['SEPLAN'].id,
      eixoId: eixosDb['Modernização Administrativa'].id,
      odsId: odsDb['ODS 16'].id,
      responsavelId: secSemPasta.id, // <- Pedro é o dono!
    },
  });

  console.log('✅ Seed com novos Eixos e Secretarias finalizado com sucesso!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
