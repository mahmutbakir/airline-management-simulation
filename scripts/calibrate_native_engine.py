
import random, math, statistics, csv
from collections import defaultdict

BASES = {
    "IST":{"airport":1.34,"lcc_fit":0.93,"fsc_conn":1.14},
    "SAW":{"airport":0.97,"lcc_fit":1.10,"fsc_conn":0.92},
    "ESB":{"airport":0.84,"lcc_fit":0.99,"fsc_conn":1.05},
    "ADB":{"airport":0.94,"lcc_fit":1.02,"fsc_conn":0.98},
    "AYT":{"airport":1.10,"lcc_fit":1.07,"fsc_conn":0.88},
}
SEASON = {
    "IST":[0.96,1.02,1.08,0.98,0.96,1.02,1.08,0.98],
    "SAW":[0.92,1.04,1.12,0.96,0.92,1.04,1.12,0.96],
    "ESB":[0.94,1.03,1.08,0.97,0.94,1.03,1.08,0.97],
    "ADB":[0.84,1.10,1.26,0.90,0.84,1.10,1.26,0.90],
    "AYT":[0.58,1.20,1.52,0.70,0.58,1.20,1.52,0.70],
}
EVENTS = {
    1:{"fuel":1.0,"demand":1.0},
    2:{"fuel":1.27,"demand":1.0},
    3:{"fuel":1.18,"demand":1.08},
    4:{"fuel":1.10,"demand":0.98},
    5:{"fuel":1.03,"demand":0.88},
    6:{"fuel":1.00,"demand":1.08},
    7:{"fuel":1.00,"demand":0.97},
    8:{"fuel":1.00,"demand":0.95},
}
def clamp(x,a,b): return max(a,min(b,x))
def simulate(model, base, skill=0.75, risk=0.5, seed=0):
    rnd=random.Random(seed)
    cash=50.0
    profits=[]
    strategic=[]
    commercial=[]
    operations=[]
    customer=[]
    resilience=[]
    fleet=4 if skill>0.6 else 3
    debt_hits=0
    for q in range(1,9):
        s=SEASON[base][q-1]
        e=EVENTS[q]
        # management adapts better with skill
        price_quality = clamp(0.82 + 0.25*skill + rnd.uniform(-0.07,0.07),0.70,1.15)
        capacity_fit = clamp(0.72 + 0.28*skill + rnd.uniform(-0.10,0.10),0.55,1.08)
        ops = clamp(68 + 25*skill - 8*risk + rnd.gauss(0,4),45,97)
        cust = clamp((72 if model=="FSC" else 68)+18*skill + rnd.gauss(0,4),45,98)
        if model=="LCC":
            fit = BASES[base]["lcc_fit"]
            rev_yield = 0.92 + 0.14*skill
            service_cost = 0.96
        else:
            fit = BASES[base]["fsc_conn"]
            rev_yield = 1.02 + 0.16*skill
            service_cost = 1.08
        # base market potential, seasonal + event
        market = 15.0*s*e["demand"]*fit
        # Q3 tourism special boost
        if q==3 and base=="AYT": market*=1.20
        if q==3 and base=="ADB": market*=1.10
        # Q5 recession business effect hurts FSC somewhat more
        if q==5 and model=="FSC": market*=0.92
        # revenue
        revenue = market * price_quality * capacity_fit * rev_yield * (0.90+0.20*skill)
        # costs
        airport = 2.8*BASES[base]["airport"]
        lease = fleet*0.95
        fuel = 3.0*e["fuel"]*(0.95+0.10*(1-skill))
        other = 3.4*service_cost*(0.95+0.10*(1-skill))
        # very high risk can increase disruption in Q4/Q7
        disruption=0
        if q in (4,7):
            disruption = (1-skill)*1.3 + risk*0.6
        cost = airport + lease + fuel + other + disruption
        profit = revenue-cost
        cash += profit
        if cash<0 and debt_hits==0:
            cash += 10
            debt_hits=1
        elif cash<0 and debt_hits>0:
            return {
                "final_score":max(20,45+profit),
                "cash":cash,"bankrupt":1,"profit":sum(profits)+profit,
                "strategic":statistics.mean(strategic) if strategic else 40,
                "commercial":statistics.mean(commercial) if commercial else 40,
                "operations":statistics.mean(operations) if operations else 40,
                "customer":statistics.mean(customer) if customer else 40,
                "resilience":statistics.mean(resilience) if resilience else 40,
            }
        profits.append(profit)
        strategic.append(clamp(65+25*skill+10*(fit-1)+rnd.gauss(0,3),35,98))
        commercial.append(clamp(58+30*skill+8*(capacity_fit-0.8)+rnd.gauss(0,4),35,98))
        operations.append(ops)
        customer.append(cust)
        resilience.append(clamp(60+28*skill-10*risk+rnd.gauss(0,5),30,98))
        # growth if profitable/skillful
        if q in (3,6) and profit>1 and skill>0.65:
            fleet += 1
    financial = clamp(60 + 4*sum(profits) + (cash-50)*0.8 - 10*debt_hits,20,98)
    subs = {
        "financial":financial,
        "strategic":statistics.mean(strategic),
        "commercial":statistics.mean(commercial),
        "operations":statistics.mean(operations),
        "customer":statistics.mean(customer),
        "resilience":statistics.mean(resilience),
    }
    score = 0.30*subs["financial"]+0.25*subs["strategic"]+0.15*subs["commercial"]+0.15*subs["operations"]+0.10*subs["customer"]+0.05*subs["resilience"]
    return {"final_score":score,"cash":cash,"bankrupt":0,"profit":sum(profits),**subs}

def main(n=5000):
    rows=[]
    rng=random.Random(20260906)
    for model in ("LCC","FSC"):
        for base in BASES:
            vals=[]
            for i in range(n//10):
                skill=rng.betavariate(5,2)
                risk=rng.random()
                r=simulate(model,base,skill,risk,seed=rng.randrange(10**9))
                vals.append(r)
            score=[x["final_score"] for x in vals]
            rows.append({
                "model":model,"base":base,
                "mean_score":statistics.mean(score),
                "median_score":statistics.median(score),
                "p10":sorted(score)[max(0,int(.10*len(score))-1)],
                "p90":sorted(score)[min(len(score)-1,int(.90*len(score)))],
                "bankruptcy_rate":sum(x["bankrupt"] for x in vals)/len(vals),
                "mean_profit":statistics.mean(x["profit"] for x in vals),
                "mean_cash":statistics.mean(x["cash"] for x in vals),
            })
    with open("native_engine_calibration_summary.csv","w",newline="",encoding="utf-8") as f:
        w=csv.DictWriter(f,fieldnames=rows[0].keys());w.writeheader();w.writerows(rows)
    print("Calibration summary")
    for r in rows:
        print(r)
if __name__=="__main__":
    main()
