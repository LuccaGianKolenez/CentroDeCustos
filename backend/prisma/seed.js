import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

function mkDate(day){ const d = new Date(); d.setDate(day); d.setHours(12,0,0,0); return d; }

async function main(){
  // admin
  const adminHash = await bcrypt.hash("admin123", 10);
  await prisma.user.upsert({
    where: { email: "admin@local" },
    update: {},
    create: { name: "Admin", email: "admin@local", passwordHash: adminHash, role: "ADMIN" }
  });

  // centers
  const centers = await prisma.center.createMany({
    data: [
      { name: "Supermercado", type: "VARIAVEL", monthlyBudget: 1500, color: "#5B8DEF" },
      { name: "Transporte",   type: "FIXO",     monthlyBudget: 600,  color: "#2DB47D" },
      { name: "Lazer",        type: "VARIAVEL", monthlyBudget: 400,  color: "#F6BD16" },
      { name: "Educação",     type: "FIXO",     monthlyBudget: 800,  color: "#E8684A" }
    ]
  });
  // get ids
  const c = await prisma.center.findMany();

  // items
  await prisma.item.createMany({
    data: [
      { description: "Compra do mês", value: 420, date: mkDate(3),  type: "DESPESA", centerId: c[0].id },
      { description: "Uber corridas", value: 90,  date: mkDate(5),  type: "DESPESA", centerId: c[1].id },
      { description: "Cinema",        value: 40,  date: mkDate(7),  type: "DESPESA", centerId: c[2].id },
      { description: "Bolsa estudo",  value: 350, date: mkDate(10), type: "RECEITA", centerId: c[3].id }
    ]
  });

  console.log("Seed concluído: admin@local / admin123");
}

main().catch(e=>{ console.error(e); process.exit(1); })
       .finally(async ()=>{ await prisma.$disconnect(); });
