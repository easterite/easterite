use std::collections::{HashMap, HashSet};

pub fn find_cycles(fwd_adj: &HashMap<String, Vec<String>>) -> Vec<Vec<String>> {
    let mut nodes: HashSet<&str> = HashSet::new();
    for (u, vs) in fwd_adj {
        nodes.insert(u.as_str());
        for v in vs {
            nodes.insert(v.as_str());
        }
    }
    let mut sorted_nodes: Vec<&str> = nodes.into_iter().collect();
    sorted_nodes.sort_unstable();

    struct State<'a> {
        index: usize,
        indices: HashMap<&'a str, usize>,
        lowlink: HashMap<&'a str, usize>,
        stack: Vec<&'a str>,
        on_stack: HashSet<&'a str>,
        cycles: Vec<Vec<String>>,
    }

    fn strongconnect<'a>(
        v: &'a str,
        adj: &'a HashMap<String, Vec<String>>,
        st: &mut State<'a>,
    ) {
        st.indices.insert(v, st.index);
        st.lowlink.insert(v, st.index);
        st.index += 1;
        st.stack.push(v);
        st.on_stack.insert(v);

        if let Some(neighbors) = adj.get(v) {
            for w in neighbors {
                let w = w.as_str();
                if !st.indices.contains_key(w) {
                    strongconnect(w, adj, st);
                    let lw = st.lowlink[w];
                    let lv = st.lowlink.get_mut(v).unwrap();
                    if lw < *lv {
                        *lv = lw;
                    }
                } else if st.on_stack.contains(w) {
                    let iw = st.indices[w];
                    let lv = st.lowlink.get_mut(v).unwrap();
                    if iw < *lv {
                        *lv = iw;
                    }
                }
            }
        }

        if st.lowlink[v] == st.indices[v] {
            let mut scc = Vec::new();
            while let Some(w) = st.stack.pop() {
                st.on_stack.remove(w);
                scc.push(w.to_string());
                if w == v {
                    break;
                }
            }
            let is_self_loop = scc.len() == 1
                && adj
                    .get(&scc[0])
                    .is_some_and(|edges| edges.iter().any(|e| e == &scc[0]));
            if scc.len() > 1 || is_self_loop {
                scc.sort();
                st.cycles.push(scc);
            }
        }
    }

    let mut st = State {
        index: 0,
        indices: HashMap::new(),
        lowlink: HashMap::new(),
        stack: Vec::new(),
        on_stack: HashSet::new(),
        cycles: Vec::new(),
    };

    for n in sorted_nodes {
        if !st.indices.contains_key(n) {
            strongconnect(n, fwd_adj, &mut st);
        }
    }

    st.cycles.sort();
    st.cycles
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn detects_three_node_cycle_and_ignores_dag() {
        let mut adj = HashMap::new();
        adj.insert("a.ts".into(), vec!["b.ts".into()]);
        adj.insert("b.ts".into(), vec!["c.ts".into()]);
        adj.insert("c.ts".into(), vec!["a.ts".into()]);
        adj.insert("d.ts".into(), vec!["a.ts".into()]);

        let cycles = find_cycles(&adj);
        assert_eq!(cycles, vec![vec!["a.ts", "b.ts", "c.ts"]]);

        let mut dag = HashMap::new();
        dag.insert("a.ts".into(), vec!["b.ts".into()]);
        dag.insert("b.ts".into(), vec!["c.ts".into()]);
        assert!(find_cycles(&dag).is_empty());
    }
}
