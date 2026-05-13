# This can generate a really big FASTA file to see how the app handles it
# The contents of the file are written to stdout

num_genomes=100000
genome_length=10000

def next_seq(seq):
    cs = list(seq)
    i = len(seq) - 1
    while i >= 0:
        c = cs[i]
        if c == 'A':
            cs[i] = 'C'
            break
        elif c == 'C':
            cs[i] = 'G'
            break
        elif c == 'G':
            cs[i] = 'T'
            break
        elif c == 'T':
            cs[i] = 'A'
            i -= 1
        else:
            raise ValueError('Invalid sequence')
    
    if i <= 0:
        raise ValueError('Could not generate next sequence')

    return ''.join(cs)

def main():
    seq = 'A' * genome_length
    for i in range(num_genomes):
        print(f'> dummy_{i}')
        print(seq)
        seq = next_seq(seq)

if __name__ == '__main__':
    main()