run(){ timeout 1700 python3 run_all.py "E everything" "$2" > /tmp/prop_$1.json 2>&1 & }
run 1 '{"rent_mult":0.35,"etf_scale":0.3}'
run 2 '{"rent_mult":0.35,"etf_scale":0.3,"inc_mult":{"salon":2,"casino":6,"hotel":6,"broker":6}}'
run 3 '{"rent_mult":0.35,"etf_scale":0.3,"inc_mult":{"salon":2,"casino":6,"hotel":6,"broker":6},"sci_req":[30,30,20]}'
run 4 '{"inc_mult":{"salon":2,"casino":6,"hotel":6,"broker":6},"sci_req":[30,30,20]}'
run 5 '{"rent_mult":0.5,"etf_scale":0.4,"inc_mult":{"salon":2,"casino":6,"hotel":6,"broker":6},"sci_req":[30,30,20]}'
